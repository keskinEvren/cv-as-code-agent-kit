import { describe, expect, it } from "vitest";

import { loadResume, loadVariants } from "@/lib/resume/load";
import { pdfSectionHeadings } from "@/lib/resume/pdf";
import { resolveVariant } from "@/lib/resume/resolve";
import type { ResolvedResume } from "@/lib/resume/view-model";
import { assertPdfSmoke, type PdfInspection } from "../scripts/pdf-smoke";

function validInspection(model: ResolvedResume): PdfInspection {
  const line = [
    model.basics.name,
    model.basics.email,
    model.basics.phone,
    ...model.sections.map((section) => pdfSectionHeadings[section]),
  ].join(" ");

  return {
    byteLength: 10_000,
    pageCount: 1,
    pageTexts: [line],
    text: line,
  };
}

describe("PDF smoke assertions", () => {
  const resume = loadResume();
  const variants = loadVariants();
  const masterModel = resolveVariant(resume, variants, variants.variants[0].id);
  const tailoredModel: ResolvedResume = {
    ...masterModel,
    variant: { ...masterModel.variant, id: "tailored-example" },
  };

  it("accepts extractable ATS text in section order", () => {
    expect(() => assertPdfSmoke(validInspection(masterModel), masterModel)).not.toThrow();
  });

  it("rejects a tailored CV that overflows to a second page", () => {
    const inspection = validInspection(tailoredModel);
    inspection.pageCount = 2;
    inspection.pageTexts.push("overflow");

    expect(() => assertPdfSmoke(inspection, tailoredModel)).toThrow(/expected 1-1/);
  });

  it("rejects a master CV that overflows beyond two pages", () => {
    const inspection = validInspection(masterModel);
    inspection.pageCount = 3;
    inspection.pageTexts.push("page 2", "overflow");

    expect(() => assertPdfSmoke(inspection, masterModel)).toThrow(/expected 1-2/);
  });

  it("rejects a blank PDF page", () => {
    const inspection = validInspection(masterModel);
    inspection.pageTexts = [""];

    expect(() => assertPdfSmoke(inspection, masterModel)).toThrow(/blank/);
  });

  it("rejects missing ATS headings", () => {
    const inspection = validInspection(masterModel);
    inspection.text = inspection.text.replace("Experience", "");

    expect(() => assertPdfSmoke(inspection, masterModel)).toThrow(/Experience/);
  });
});
