import type { Resume, VariantsData } from "../resume/schema";
import type { ApplicationOverride } from "./schema";

export type TailorPromptOptions = {
  jobDescription: string;
  baseVariantId: string;
  language: "tr" | "en";
  company?: string;
  role?: string;
};

export function createDefaultOverride(
  resume: Resume,
  variants: VariantsData,
  baseVariantId: string,
  language: "tr" | "en" = "en",
): ApplicationOverride {
  const base =
    variants.variants.find(({ id }) => id === baseVariantId) ?? variants.variants[0];
  const summary = resume.summaries[base.summaryKey] ?? Object.values(resume.summaries)[0];

  const isTr = language === "tr";
  return {
    schemaVersion: 1,
    slug: `tailored-${base.id}`,
    company: "Target Company",
    role: base.label,
    language,
    baseVariantId: base.id,
    summaryOverride: summary,
    sections: [...base.sections],
    skillGroupIds: base.skillGroupIds ? [...base.skillGroupIds] : undefined,
    work: base.work.map((item) => ({
      id: item.id,
      ...(item.bulletIds ? { bulletIds: [...item.bulletIds] } : {}),
    })),
    projects: base.projects.map((item) => ({
      id: item.id,
      ...(item.bulletIds ? { bulletIds: [...item.bulletIds] } : {}),
    })),
    coverLetter: {
      greeting: isTr ? "Merhaba Ekip," : "Dear Hiring Team,",
      paragraphs: [
        isTr
          ? `${base.label} pozisyonu için deneyim ve projelerimle nasıl değer üretebileceğimi paylaşmak istiyorum.`
          : `I am writing to express my interest in the ${base.label} role and share how my hands-on product and engineering experience aligns with your team's goals.`,
      ],
      closing: isTr ? "Saygılarımla," : "Best regards,",
      signature: resume.basics.name,
    },
    linkedinDm: {
      tr: `Merhaba, ${base.label} pozisyonu için başvurumu iletmek istedim. TypeScript, Next.js ve ürün geliştirme odaklı tecrübemle ekibinize katkı sağlayabileceğime inanıyorum. Uygun olursanız kısaca görüşmek isterim.`,
      en: `Hi, I recently applied for the ${base.label} role and wanted to reach out directly. My background across TypeScript, Next.js, and end-to-end product delivery aligns closely with your stack. Would love to connect briefly if you have a moment.`,
    },
  };
}

export function buildTailorPrompt(
  resume: Resume,
  variants: VariantsData,
  options: TailorPromptOptions,
): string {
  const baseVariant =
    variants.variants.find(({ id }) => id === options.baseVariantId) ?? variants.variants[0];

  const canonicalSkills = resume.skills
    .map((group) => `- ${group.id} (${group.label}): ${group.items.join(", ")}`)
    .join("\n");

  const canonicalWork = resume.work
    .map((work) => {
      const bullets = work.bullets
        .map((bullet) => `    - ${bullet.id}: ${bullet.text}`)
        .join("\n");
      return `- ${work.id} | ${work.position} @ ${work.company} (${work.startDate} - ${work.endDate ?? "Present"})\n${bullets}`;
    })
    .join("\n");

  const canonicalProjects = resume.projects
    .map((project) => {
      const bullets = project.bullets
        .map((bullet) => `    - ${bullet.id}: ${bullet.text}`)
        .join("\n");
      return `- ${project.id} | ${project.name}${project.subtitle ? ` — ${project.subtitle}` : ""}\n${bullets}`;
    })
    .join("\n");

  const targetMeta = [
    options.company ? `Company: ${options.company}` : null,
    options.role ? `Role: ${options.role}` : null,
    `Base variant: ${baseVariant.id}`,
    `Cover letter & summary language: ${options.language}`,
  ]
    .filter(Boolean)
    .join("\n");

  return [
    `You are tailoring ${resume.basics.name}'s CV from canonical master data.`,
    "",
    "STRICT ZERO-HALLUCINATION RULES:",
    "1. NEVER invent employers, dates, job titles, technologies, metrics, or links not present in the canonical data below.",
    "2. ONLY reference existing IDs from skillGroupIds, work[].id, work[].bulletIds[], projects[].id, and projects[].bulletIds[].",
    "3. Keep selection concise so the resulting CV fits cleanly on ONE A4 page (typically 3-4 work items or 2-3 work items + 2 projects, 1-4 bullets per item).",
    "4. Output ONLY valid JSON matching the ApplicationOverride schema below (no markdown prose outside the JSON).",
    "5. Cover letter must stay grounded in the selected canonical experiences/projects and match the requested language.",
    "6. Both linkedinDm.tr and linkedinDm.en MUST be at most 3 sentences each.",
    "",
    "TARGET CONTEXT:",
    targetMeta,
    "",
    "JOB DESCRIPTION:",
    options.jobDescription.trim(),
    "",
    "CANONICAL SKILLS:",
    canonicalSkills,
    "",
    "CANONICAL WORK:",
    canonicalWork,
    "",
    "CANONICAL PROJECTS:",
    canonicalProjects,
    "",
    "REQUIRED JSON SCHEMA:",
    JSON.stringify(
      {
        schemaVersion: 1,
        slug: "company-role-kebab-case",
        company: "Company Name",
        role: "Target Role",
        language: options.language,
        baseVariantId: baseVariant.id,
        headlineOverride: "Optional concise headline grounded in canonical skills",
        summaryOverride: "2-3 sentence tailored summary grounded strictly in canonical facts",
        sections: baseVariant.sections,
        skillGroupIds: baseVariant.skillGroupIds ?? ["software-engineering", "delivery"],
        work: [{ id: "existing-work-id", bulletIds: ["existing-bullet-id"] }],
        projects: [{ id: "existing-project-id", bulletIds: ["existing-bullet-id"] }],
        coverLetter: {
          greeting: "Dear Hiring Team,",
          paragraphs: ["Paragraph 1", "Paragraph 2", "Paragraph 3"],
          closing: "Best regards,",
          signature: resume.basics.name,
        },
        linkedinDm: {
          tr: "En fazla 3 cümlelik Türkçe LinkedIn mesajı.",
          en: "At most 3-sentence English LinkedIn message.",
        },
      },
      null,
      2,
    ),
  ].join("\n");
}

export function formatCoverLetterMarkdown(override: ApplicationOverride): string {
  return [
    `# Cover Letter — ${override.company} (${override.role})`,
    "",
    override.coverLetter.greeting,
    "",
    ...override.coverLetter.paragraphs.flatMap((paragraph) => [paragraph, ""]),
    override.coverLetter.closing,
    override.coverLetter.signature,
    "",
  ].join("\n");
}

export function formatLinkedinDmMarkdown(override: ApplicationOverride): string {
  return [
    `# LinkedIn DM — ${override.company} (${override.role})`,
    "",
    "## Türkçe",
    "",
    override.linkedinDm.tr,
    "",
    "## English",
    "",
    override.linkedinDm.en,
    "",
  ].join("\n");
}
