import { describe, expect, it } from "vitest";

import { loadResume, loadTemplateResumeData, loadVariants } from "@/lib/resume/load";
import {
  buildTailorPrompt,
  countSentences,
  createDefaultOverride,
  resolveTailoredResume,
  validateApplicationOverride,
} from "@/lib/tailor";
import { listApplications } from "@/lib/tailor/storage";

describe("tailor schema and zero-hallucination validation", () => {
  it("resolves a valid override and applies summary/headline overrides", () => {
    const resume = loadResume();
    const variants = loadVariants();
    const baseId = variants.variants[0].id;
    const override = createDefaultOverride(resume, variants, baseId, "en");
    override.slug = "acme-fullstack";
    override.company = "Acme Corp";
    override.role = "Senior Full-Stack Engineer";
    override.headlineOverride = "Full-Stack TypeScript & Next.js Engineer";
    override.summaryOverride = "Tailored summary strictly grounded in canonical experience.";

    const resolved = resolveTailoredResume(resume, variants, override);

    expect(resolved.variant.id).toBe("acme-fullstack");
    expect(resolved.variant.label).toBe("Acme Corp — Senior Full-Stack Engineer");
    expect(resolved.variant.noindex).toBe(true);
    expect(resolved.basics.headline).toBe("Full-Stack TypeScript & Next.js Engineer");
    expect(resolved.summary).toBe("Tailored summary strictly grounded in canonical experience.");
  });

  it("rejects hallucinated work, project, bullet, skill group, or base variant IDs", () => {
    const resume = loadResume();
    const variants = loadVariants();
    const baseId = variants.variants[0].id;

    const badWork = createDefaultOverride(resume, variants, baseId);
    badWork.work = [{ id: "invented-company-2026" }];
    expect(() => validateApplicationOverride(badWork, resume, variants)).toThrow(
      /unknown work item/,
    );

    const badWorkBullet = createDefaultOverride(resume, variants, baseId);
    badWorkBullet.work[0].bulletIds = ["invented-metric"];
    expect(() => validateApplicationOverride(badWorkBullet, resume, variants)).toThrow(
      /unknown bullet/,
    );

    const badProject = createDefaultOverride(resume, variants, baseId);
    badProject.projects = [{ id: "invented-project" }];
    expect(() => validateApplicationOverride(badProject, resume, variants)).toThrow(
      /unknown project/,
    );

    const badProjectBullet = createDefaultOverride(resume, variants, baseId);
    badProjectBullet.projects[0].bulletIds = ["invented-bullet"];
    expect(() => validateApplicationOverride(badProjectBullet, resume, variants)).toThrow(
      /unknown bullet/,
    );

    const badSkill = createDefaultOverride(resume, variants, baseId);
    badSkill.skillGroupIds = ["invented-skill-group"];
    expect(() => validateApplicationOverride(badSkill, resume, variants)).toThrow(
      /unknown skill group/,
    );

    const badBase = createDefaultOverride(resume, variants, baseId);
    badBase.baseVariantId = "nonexistent-variant";
    expect(() => validateApplicationOverride(badBase, resume, variants)).toThrow(
      /unknown baseVariantId/,
    );
  });

  it("enforces pre-render privacy sanitization on tailored resumes", () => {
    const resume = structuredClone(loadResume());
    const variants = loadVariants();
    const baseId = variants.variants[0].id;
    const secretRepo = "https://github.com/example/secret-internal-repo";
    const internalNote = "DO_NOT_LEAK_INTERNAL_NOTE";
    resume.projects[0].repositoryVisibility = "private";
    resume.projects[0].repositoryUrl = secretRepo;
    resume.projects[0].internalNotes = [internalNote];
    resume.work[0].internalNotes = [internalNote];

    const override = createDefaultOverride(resume, variants, baseId);
    const resolved = resolveTailoredResume(resume, variants, override);
    const serialized = JSON.stringify(resolved);

    expect(serialized).not.toContain(secretRepo);
    expect(serialized).not.toContain(internalNote);
    expect(resolved.projects[0].repositoryUrl).toBeUndefined();
  });

  it("strips basics.photoUrl when showPhoto is false and preserves it otherwise", () => {
    const resume = structuredClone(loadResume());
    const variants = loadVariants();
    resume.basics.photoUrl = "/avatar.jpg";

    const hiddenPhoto = createDefaultOverride(resume, variants, variants.variants[0].id);
    hiddenPhoto.showPhoto = false;
    expect(resolveTailoredResume(resume, variants, hiddenPhoto).basics.photoUrl).toBeUndefined();

    const visiblePhoto = createDefaultOverride(resume, variants, variants.variants[0].id);
    expect(resolveTailoredResume(resume, variants, visiblePhoto).basics.photoUrl).toBe(
      "/avatar.jpg",
    );
  });

  it("enforces at most 3 sentences for LinkedIn DM while allowing dotted tech names", () => {
    const resume = loadResume();
    const variants = loadVariants();
    const override = createDefaultOverride(resume, variants, variants.variants[0].id);

    override.linkedinDm.en =
      "Hi! I built Next.js v1.4.0 systems at Acme Corp. Let's connect soon.";
    expect(countSentences(override.linkedinDm.en)).toBe(3);
    expect(() => validateApplicationOverride(override, resume, variants)).not.toThrow();

    override.linkedinDm.en = "Sentence one. Sentence two. Sentence three. Sentence four.";
    expect(() => validateApplicationOverride(override, resume, variants)).toThrow(
      /at most 3 sentences/,
    );
  });

  it("builds a tailor prompt containing canonical IDs and the job description", () => {
    const resume = loadResume();
    const variants = loadVariants();
    const prompt = buildTailorPrompt(resume, variants, {
      jobDescription: "Looking for a TypeScript + Next.js + PostgreSQL engineer.",
      baseVariantId: variants.variants[0].id,
      language: "en",
      company: "Acme",
      role: "Full-Stack Engineer",
    });

    expect(prompt).toContain(resume.work[0].id);
    expect(prompt).toContain(resume.projects[0].id);
    expect(prompt).toContain("Looking for a TypeScript + Next.js + PostgreSQL engineer.");
    expect(prompt).toContain("STRICT ZERO-HALLUCINATION RULES");
  });

  it("loads and validates template applications from disk via listApplications", () => {
    const { resume, variants } = loadTemplateResumeData();
    const apps = listApplications(resume, variants);

    expect(apps.some((app) => app.slug === "example-fullstack")).toBe(true);
  });
});
