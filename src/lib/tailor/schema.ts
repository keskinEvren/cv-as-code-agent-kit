import { z } from "zod";

import { sectionIdSchema, stableIdSchema } from "../resume/schema";

const itemSelectionSchema = z.object({
  id: stableIdSchema,
  bulletIds: z.array(stableIdSchema).min(1).optional(),
});

/**
 * Counts sentences while ignoring decimal numbers (v1.4.0), dotted frameworks
 * (Next.js, React.js), and abbreviations like A.Ş.
 */
export function countSentences(text: string): number {
  const normalized = text.trim();
  if (!normalized) return 0;

  // Mask common dotted tech tokens and version strings before splitting.
  const masked = normalized
    .replace(/\b\d+\.\d+(?:\.\d+)*\b/g, (match) => match.replaceAll(".", "_"))
    .replace(/\b(?:Next|React|Node|Vue|Nuxt|Express|Nest|Three|Pdf|PDF)\.js\b/gi, (match) =>
      match.replaceAll(".", "_"),
    )
    .replace(/\bA\.Ş\./g, "A_Ş_");

  const parts = masked
    .split(/(?<=[.!?])\s+(?=[A-ZÇĞİÖŞÜ0-9"'(\[])/)
    .map((part) => part.trim())
    .filter(Boolean);

  return parts.length;
}

export const applicationOverrideSchema = z
  .object({
    schemaVersion: z.literal(1),
    slug: stableIdSchema,
    company: z.string().trim().min(1),
    role: z.string().trim().min(1),
    language: z.enum(["tr", "en"]),
    baseVariantId: stableIdSchema,
    showPhoto: z.boolean().optional(),
    headlineOverride: z.string().trim().min(1).optional(),
    summaryOverride: z.string().trim().min(1),
    sections: z.array(sectionIdSchema).min(1).optional(),
    skillGroupIds: z.array(stableIdSchema).min(1).optional(),
    work: z.array(itemSelectionSchema).min(1),
    projects: z.array(itemSelectionSchema),
    coverLetter: z.object({
      greeting: z.string().trim().min(1),
      paragraphs: z.array(z.string().trim().min(1)).min(1).max(6),
      closing: z.string().trim().min(1),
      signature: z.string().trim().min(1),
    }),
    linkedinDm: z.object({
      tr: z.string().trim().min(1),
      en: z.string().trim().min(1),
    }),
  })
  .superRefine((override, context) => {
    for (const locale of ["tr", "en"] as const) {
      const sentenceCount = countSentences(override.linkedinDm[locale]);
      if (sentenceCount > 3) {
        context.addIssue({
          code: "custom",
          message: `linkedinDm.${locale} must be at most 3 sentences (found ${sentenceCount})`,
          path: ["linkedinDm", locale],
        });
      }
    }
  });

export type ApplicationOverride = z.infer<typeof applicationOverrideSchema>;
