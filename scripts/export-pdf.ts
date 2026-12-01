import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";

import { loadResumeData, resolveVariant, ResumeDataError } from "../src/lib/resume";
import { pdfFileNameForVariant } from "../src/lib/resume/pdf";
import { exportPdf, startLocalServer, stopServer, waitForCvPage } from "./pdf-runtime";
import { assertPdfSmoke, inspectPdf } from "./pdf-smoke";

const { resume, variants } = loadResumeData();
const knownVariantIds = variants.variants.map(({ id }) => id);
const variantId = readVariantArgument(process.argv.slice(2)) ?? knownVariantIds[0];

if (!variantId || !knownVariantIds.includes(variantId)) {
  throw new ResumeDataError(
    `Unknown variant "${variantId ?? ""}". Choose one of: ${knownVariantIds.join(", ")}`,
  );
}

const model = resolveVariant(resume, variants, variantId);
const outputDirectory = resolve("dist");
const outputPath = resolve(
  outputDirectory,
  pdfFileNameForVariant(variantId, resume.basics.name),
);
await mkdir(outputDirectory, { recursive: true });

const configuredBaseUrl = process.env.CV_BASE_URL?.replace(/\/$/, "");
const server = configuredBaseUrl ? undefined : await startLocalServer();
const baseUrl = configuredBaseUrl ?? server?.baseUrl;

if (!baseUrl) throw new Error("Unable to determine the CV server URL");

try {
  const pageUrl = `${baseUrl}/cv/${variantId}`;
  await waitForCvPage(pageUrl);
  await exportPdf(pageUrl, outputPath, variantId);
  const inspection = await inspectPdf(outputPath);
  assertPdfSmoke(inspection, model);
  console.log(
    `Created ${outputPath} (${inspection.pageCount} page(s), ${inspection.byteLength} bytes).`,
  );
} finally {
  await stopServer(server?.process);
}

function readVariantArgument(argv: string[]): string | undefined {
  const inline = argv.find((argument) => argument.startsWith("--variant="));
  if (inline) return inline.slice("--variant=".length);
  const index = argv.indexOf("--variant");
  return index >= 0 ? argv[index + 1] : undefined;
}
