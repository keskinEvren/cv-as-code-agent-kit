import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

import type { Resume, VariantsData } from "./schema";
import { validateResume, validateVariants } from "./validation";

function readJsonFile(filePath: string): unknown {
  return JSON.parse(readFileSync(filePath, "utf8"));
}

function resolveDataPath(localName: string, templateName: string): string {
  const dataDir = resolve(process.cwd(), "data");
  if (process.env.CV_USE_TEMPLATE_DATA !== "1") {
    const localPath = resolve(dataDir, localName);
    if (existsSync(localPath)) return localPath;
  }
  return resolve(dataDir, templateName);
}

export function hasLocalResumeOverride(): boolean {
  const dataDir = resolve(process.cwd(), "data");
  return (
    existsSync(resolve(dataDir, "resume.local.json")) ||
    existsSync(resolve(dataDir, "variants.local.json"))
  );
}

export function loadResume(): Resume {
  const filePath = resolveDataPath("resume.local.json", "resume.master.json");
  return validateResume(readJsonFile(filePath));
}

export function loadVariants(resume = loadResume()): VariantsData {
  const filePath = resolveDataPath("variants.local.json", "variants.json");
  return validateVariants(readJsonFile(filePath), resume);
}

export function loadResumeData(): {
  resume: Resume;
  variants: VariantsData;
} {
  const resume = loadResume();
  return { resume, variants: loadVariants(resume) };
}

export function loadTemplateResumeData(): {
  resume: Resume;
  variants: VariantsData;
} {
  const dataDir = resolve(process.cwd(), "data");
  const resume = validateResume(readJsonFile(resolve(dataDir, "resume.master.json")));
  const variants = validateVariants(
    readJsonFile(resolve(dataDir, "variants.json")),
    resume,
  );
  return { resume, variants };
}
