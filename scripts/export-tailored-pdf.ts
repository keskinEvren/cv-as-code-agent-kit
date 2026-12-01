import { resolve } from "node:path";

import { loadResumeData } from "../src/lib/resume";
import { resolveTailoredResume } from "../src/lib/tailor";
import { assertSafeAppSlug, loadApplicationOverride } from "../src/lib/tailor/storage";
import { exportPdf, startLocalServer, stopServer, waitForCvPage } from "./pdf-runtime";
import { assertPdfSmoke, inspectPdf } from "./pdf-smoke";

const slug = assertSafeAppSlug(readRequiredApp(process.argv.slice(2)));
const { resume, variants } = loadResumeData();
const override = loadApplicationOverride(slug, resume, variants);
const model = resolveTailoredResume(resume, variants, override);
const outputPath = resolve("applications", slug, `${slug}-cv.pdf`);

const configuredBaseUrl = process.env.CV_BASE_URL?.replace(/\/$/, "");
const server = configuredBaseUrl ? undefined : await startLocalServer();
const baseUrl = configuredBaseUrl ?? server?.baseUrl;

if (!baseUrl) throw new Error("Unable to determine the CV server URL");

try {
  const pageUrl = `${baseUrl}/tailor/print?app=${encodeURIComponent(slug)}`;
  await waitForCvPage(pageUrl);
  await exportPdf(pageUrl, outputPath, override.slug);
  const inspection = await inspectPdf(outputPath);
  assertPdfSmoke(inspection, model);
  console.log(
    `Created ${outputPath} (${inspection.pageCount} page(s), ${inspection.byteLength} bytes).`,
  );
} finally {
  await stopServer(server?.process);
}

function readRequiredApp(argv: string[]): string {
  const inline = argv.find((argument) => argument.startsWith("--app="));
  if (inline) return inline.slice("--app=".length);
  const index = argv.indexOf("--app");
  const value = index >= 0 ? argv[index + 1] : undefined;
  if (!value) {
    throw new Error(
      "Missing application slug. Usage: npm run tailor:pdf -- --app example-fullstack",
    );
  }
  return value;
}
