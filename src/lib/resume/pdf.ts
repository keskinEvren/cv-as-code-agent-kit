import type { SectionId } from "./schema";

export const pdfSectionHeadings: Record<SectionId, string> = {
  skills: "Skills",
  work: "Experience",
  projects: "Projects",
  education: "Education",
  certificates: "Certificates",
  languages: "Languages",
};

function toAsciiTitleTokens(input: string): string {
  const transliterated = input
    .replace(/ğ/g, "g")
    .replace(/Ğ/g, "G")
    .replace(/ü/g, "u")
    .replace(/Ü/g, "U")
    .replace(/ş/g, "s")
    .replace(/Ş/g, "S")
    .replace(/ı/g, "i")
    .replace(/İ/g, "I")
    .replace(/ö/g, "o")
    .replace(/Ö/g, "O")
    .replace(/ç/g, "c")
    .replace(/Ç/g, "C");

  return transliterated
    .trim()
    .split(/[^A-Za-z0-9]+/)
    .filter(Boolean)
    .map((word) => word[0].toUpperCase() + word.slice(1))
    .join("-");
}

export function pdfFileNameForVariant(
  variantId: string,
  ownerName = "Resume",
): string {
  const ownerSlug = toAsciiTitleTokens(ownerName) || "Resume";
  const variantSlug = toAsciiTitleTokens(variantId) || "Master";
  return `${ownerSlug}-${variantSlug}-CV.pdf`;
}
