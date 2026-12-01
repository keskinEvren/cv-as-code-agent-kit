import { buildViewModel } from "../resume/resolve";
import type { Resume, Variant, VariantsData } from "../resume/schema";
import { ResumeDataError, validateResume, validateVariants } from "../resume/validation";
import type { ResolvedResume } from "../resume/view-model";
import { applicationOverrideSchema, type ApplicationOverride } from "./schema";

function assertUniqueStrings(
  values: ReadonlyArray<string>,
  label: string,
  slug: string,
): void {
  const seen = new Set<string>();
  for (const value of values) {
    if (seen.has(value)) {
      throw new ResumeDataError(
        `Application override "${slug}" has duplicate ${label} "${value}"`,
      );
    }
    seen.add(value);
  }
}

export function validateApplicationOverride(
  overrideInput: unknown,
  resume: Resume,
  variants: VariantsData,
): ApplicationOverride {
  const override = applicationOverrideSchema.parse(overrideInput);

  const baseVariant = variants.variants.find(({ id }) => id === override.baseVariantId);
  if (!baseVariant) {
    throw new ResumeDataError(
      `Application override "${override.slug}" references unknown baseVariantId "${override.baseVariantId}"`,
    );
  }

  if (override.sections) {
    assertUniqueStrings(override.sections, "section", override.slug);
  }

  if (override.skillGroupIds) {
    assertUniqueStrings(override.skillGroupIds, "skill group", override.slug);
    const skillIds = new Set(resume.skills.map(({ id }) => id));
    for (const skillId of override.skillGroupIds) {
      if (!skillIds.has(skillId)) {
        throw new ResumeDataError(
          `Application override "${override.slug}" references unknown skill group "${skillId}"`,
        );
      }
    }
  }

  assertUniqueStrings(
    override.work.map(({ id }) => id),
    "work item",
    override.slug,
  );
  const workById = new Map(resume.work.map((item) => [item.id, item]));
  for (const selection of override.work) {
    const work = workById.get(selection.id);
    if (!work) {
      throw new ResumeDataError(
        `Application override "${override.slug}" references unknown work item "${selection.id}"`,
      );
    }
    if (selection.bulletIds) {
      assertUniqueStrings(
        selection.bulletIds,
        `bullet on work "${selection.id}"`,
        override.slug,
      );
      const available = new Set(work.bullets.map(({ id }) => id));
      for (const bulletId of selection.bulletIds) {
        if (!available.has(bulletId)) {
          throw new ResumeDataError(
            `Application override "${override.slug}" references unknown bullet "${bulletId}" on work "${selection.id}"`,
          );
        }
      }
    }
  }

  assertUniqueStrings(
    override.projects.map(({ id }) => id),
    "project",
    override.slug,
  );
  const projectById = new Map(resume.projects.map((item) => [item.id, item]));
  for (const selection of override.projects) {
    const project = projectById.get(selection.id);
    if (!project) {
      throw new ResumeDataError(
        `Application override "${override.slug}" references unknown project "${selection.id}"`,
      );
    }
    if (selection.bulletIds) {
      assertUniqueStrings(
        selection.bulletIds,
        `bullet on project "${selection.id}"`,
        override.slug,
      );
      const available = new Set(project.bullets.map(({ id }) => id));
      for (const bulletId of selection.bulletIds) {
        if (!available.has(bulletId)) {
          throw new ResumeDataError(
            `Application override "${override.slug}" references unknown bullet "${bulletId}" on project "${selection.id}"`,
          );
        }
      }
    }
  }

  return override;
}

export function resolveTailoredResume(
  resumeInput: Resume | unknown,
  variantsInput: VariantsData | unknown,
  overrideInput: ApplicationOverride | unknown,
): ResolvedResume {
  const resume = validateResume(resumeInput);
  const variants = validateVariants(variantsInput, resume);
  const override = validateApplicationOverride(overrideInput, resume, variants);

  const baseVariant = variants.variants.find(({ id }) => id === override.baseVariantId);
  if (!baseVariant) {
    throw new ResumeDataError(
      `Unknown base variant "${override.baseVariantId}"`,
    );
  }

  const syntheticVariant: Variant = {
    ...baseVariant,
    sections: override.sections ?? baseVariant.sections,
    skillGroupIds: override.skillGroupIds ?? baseVariant.skillGroupIds,
    work: override.work,
    projects: override.projects,
  };

  const resolved = buildViewModel(resume, syntheticVariant);

  return {
    ...resolved,
    variant: {
      id: override.slug,
      label: `${override.company} — ${override.role}`,
      public: baseVariant.public,
      noindex: true,
    },
    basics: {
      ...resolved.basics,
      headline: override.headlineOverride ?? resolved.basics.headline,
      photoUrl: override.showPhoto === false ? undefined : resolved.basics.photoUrl,
    },
    summary: override.summaryOverride,
  };
}
