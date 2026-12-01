import type { Metadata } from "next";

import { TailorStudio } from "@/components/tailor/TailorStudio";
import { loadResume, loadResumeData } from "@/lib/resume";
import { listApplications } from "@/lib/tailor/storage";

export const dynamic = "force-dynamic";

export function generateMetadata(): Metadata {
  const { basics } = loadResume();
  return {
    title: `Tailored Applications | ${basics.name}`,
    description: "Clean A4 preview and export for agent-tailored job applications.",
    robots: { index: false, follow: false },
  };
}

type TailorPageProps = {
  searchParams: Promise<{ app?: string }>;
};

export default async function TailorPage({ searchParams }: TailorPageProps) {
  const { app } = await searchParams;
  const { resume, variants } = loadResumeData();
  const applications = listApplications(resume, variants);

  const initialSlug =
    app && applications.some(({ slug }) => slug === app)
      ? app
      : (applications[0]?.slug ?? "");

  return (
    <TailorStudio
      applications={applications}
      initialSlug={initialSlug}
      variants={variants.variants.map(({ id, label }) => ({ id, label }))}
    />
  );
}
