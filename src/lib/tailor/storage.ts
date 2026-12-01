import { existsSync, readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

import type { Resume, VariantsData } from "../resume/schema";
import { ResumeDataError } from "../resume/validation";
import type { ResolvedResume } from "../resume/view-model";
import { resolveTailoredResume, validateApplicationOverride } from "./resolve";
import type { ApplicationOverride } from "./schema";

const SAFE_SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export type LoadedApplication = {
  slug: string;
  override: ApplicationOverride;
  resolved: ResolvedResume;
};

export function assertSafeAppSlug(slug: string): string {
  if (!SAFE_SLUG_PATTERN.test(slug)) {
    throw new ResumeDataError(
      `Invalid application slug "${slug}". Use lowercase kebab-case only.`,
    );
  }
  return slug;
}

export function loadApplicationOverride(
  slug: string,
  resume: Resume,
  variants: VariantsData,
  applicationsDirectory = resolve(process.cwd(), "applications"),
): ApplicationOverride {
  const safeSlug = assertSafeAppSlug(slug);
  const overridePath = resolve(applicationsDirectory, safeSlug, "override.json");
  const raw = readFileSync(overridePath, "utf8");
  return validateApplicationOverride(JSON.parse(raw), resume, variants);
}

export function listApplications(
  resume: Resume,
  variants: VariantsData,
  applicationsDirectory = resolve(process.cwd(), "applications"),
): LoadedApplication[] {
  if (!existsSync(applicationsDirectory)) return [];

  const entries = readdirSync(applicationsDirectory, { withFileTypes: true });
  const loaded: LoadedApplication[] = [];

  for (const entry of entries) {
    if (!entry.isDirectory() || !SAFE_SLUG_PATTERN.test(entry.name)) continue;
    const overridePath = resolve(applicationsDirectory, entry.name, "override.json");
    if (!existsSync(overridePath)) continue;

    try {
      const override = loadApplicationOverride(
        entry.name,
        resume,
        variants,
        applicationsDirectory,
      );
      const resolved = resolveTailoredResume(resume, variants, override);
      loaded.push({ slug: override.slug, override, resolved });
    } catch {
      // Skip incomplete or invalid drafts so one broken folder does not break /tailor.
    }
  }

  return loaded.sort((a, b) => {
    if (a.slug.startsWith("example-") && !b.slug.startsWith("example-")) return 1;
    if (!a.slug.startsWith("example-") && b.slug.startsWith("example-")) return -1;
    return a.slug.localeCompare(b.slug);
  });
}

export function encodeOverridePayload(override: ApplicationOverride): string {
  return Buffer.from(JSON.stringify(override), "utf8").toString("base64url");
}

export function decodeOverridePayload(payload: string): unknown {
  const decoded = Buffer.from(payload, "base64url").toString("utf8");
  return JSON.parse(decoded);
}
