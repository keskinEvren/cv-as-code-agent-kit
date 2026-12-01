import { spawn, type ChildProcess } from "node:child_process";
import { createServer } from "node:net";
import { resolve } from "node:path";

import { chromium } from "playwright";

export async function exportPdf(
  url: string,
  outputPath: string,
  expectedVariant: string,
): Promise<void> {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({
    viewport: { width: 1280, height: 900 },
  });
  const browserErrors: string[] = [];

  page.on("console", (message) => {
    if (message.type() === "error") browserErrors.push(message.text());
  });
  page.on("pageerror", (error) => browserErrors.push(error.message));

  try {
    const response = await page.goto(url, { waitUntil: "networkidle" });
    if (!response?.ok()) {
      throw new Error(`CV page returned HTTP ${response?.status() ?? "unknown"}`);
    }

    await page.waitForSelector(
      `.resume-document[data-variant="${expectedVariant}"][data-render-complete="true"]`,
    );
    await page.evaluate(() => document.fonts.ready);
    await page.emulateMedia({ media: "print" });

    if (browserErrors.length) {
      throw new Error(`Browser rendering errors:\n${browserErrors.join("\n")}`);
    }

    await page.pdf({
      path: outputPath,
      format: "A4",
      printBackground: true,
      preferCSSPageSize: true,
      margin: { top: "0", right: "0", bottom: "0", left: "0" },
    });
  } finally {
    await browser.close();
  }
}

export async function startLocalServer(): Promise<{
  baseUrl: string;
  process: ChildProcess;
}> {
  const port = await findAvailablePort();
  // Invoke Next's JS CLI via node directly so Windows does not throw spawn EINVAL on .cmd shims.
  const nextCli = resolve("node_modules", "next", "dist", "bin", "next");
  const child = spawn(
    process.execPath,
    [nextCli, "dev", "--hostname", "127.0.0.1", "--port", String(port)],
    {
      cwd: process.cwd(),
      env: { ...process.env, NEXT_TELEMETRY_DISABLED: "1" },
      stdio: ["ignore", "pipe", "pipe"],
    },
  );

  let serverLog = "";
  child.stdout?.on("data", (chunk: Buffer) => {
    serverLog += chunk.toString();
  });
  child.stderr?.on("data", (chunk: Buffer) => {
    serverLog += chunk.toString();
  });

  child.once("exit", (code) => {
    if (code && code !== 0) {
      console.error(`Local Next.js server exited with code ${code}.\n${serverLog}`);
    }
  });

  return { baseUrl: `http://127.0.0.1:${port}`, process: child };
}

export async function waitForCvPage(url: string): Promise<void> {
  const deadline = Date.now() + 60_000;
  let lastError: unknown;

  while (Date.now() < deadline) {
    try {
      const response = await fetch(url);
      if (response.ok && (await response.text()).includes("data-cv-app")) return;
    } catch (error) {
      lastError = error;
    }
    await new Promise((resolveDelay) => setTimeout(resolveDelay, 400));
  }

  throw new Error(`CV server did not become ready at ${url}: ${String(lastError ?? "timeout")}`);
}

export async function findAvailablePort(): Promise<number> {
  return new Promise((resolvePort, reject) => {
    const server = createServer();
    server.once("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const address = server.address();
      if (!address || typeof address === "string") {
        server.close();
        reject(new Error("Unable to allocate a local port"));
        return;
      }
      server.close(() => resolvePort(address.port));
    });
  });
}

export async function stopServer(child?: ChildProcess): Promise<void> {
  if (!child || child.killed || child.exitCode !== null) return;
  child.kill("SIGTERM");
  await Promise.race([
    new Promise<void>((resolveExit) => child.once("exit", () => resolveExit())),
    new Promise<void>((resolveTimeout) => setTimeout(resolveTimeout, 2_000)),
  ]);
}
