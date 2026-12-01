import { NextResponse } from "next/server";
import { chromium } from "playwright";

import { loadResumeData } from "@/lib/resume";
import { validateApplicationOverride } from "@/lib/tailor";
import { encodeOverridePayload } from "@/lib/tailor/storage";

export const runtime = "nodejs";

export async function POST(request: Request) {
  let overridePayload: unknown;
  try {
    const body = (await request.json()) as { override?: unknown };
    overridePayload = body.override;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const { resume, variants } = loadResumeData();
  let override;
  try {
    override = validateApplicationOverride(overridePayload, resume, variants);
  } catch (error) {
    return NextResponse.json(
      {
        error: "Override failed validation.",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 422 },
    );
  }

  const origin = new URL(request.url).origin;
  const encoded = encodeOverridePayload(override);
  const targetUrl = `${origin}/tailor/print?payload=${encodeURIComponent(encoded)}`;

  let browser;
  try {
    browser = await chromium.launch({ headless: true });
    const page = await browser.newPage({
      viewport: { width: 1280, height: 900 },
    });

    const response = await page.goto(targetUrl, { waitUntil: "networkidle" });
    if (!response?.ok()) {
      return NextResponse.json(
        { error: `Print route returned HTTP ${response?.status() ?? "unknown"}` },
        { status: 500 },
      );
    }

    await page.waitForSelector(
      `.resume-document[data-variant="${override.slug}"][data-render-complete="true"]`,
    );
    await page.evaluate(() => document.fonts.ready);
    await page.emulateMedia({ media: "print" });

    const pdfBytes = await page.pdf({
      format: "A4",
      printBackground: true,
      preferCSSPageSize: true,
      margin: { top: "0", right: "0", bottom: "0", left: "0" },
    });

    return new NextResponse(new Uint8Array(pdfBytes), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${override.slug}-cv.pdf"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    return NextResponse.json(
      {
        error: "Playwright PDF generation failed. Use Print / Save PDF fallback.",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    );
  } finally {
    if (browser) {
      await browser.close();
    }
  }
}
