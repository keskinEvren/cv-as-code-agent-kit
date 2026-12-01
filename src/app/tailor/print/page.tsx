import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ResumeDocument } from "@/components/resume/ResumeDocument";
import { loadResumeData } from "@/lib/resume";
import { resolveTailoredResume } from "@/lib/tailor";
import {
  decodeOverridePayload,
  loadApplicationOverride,
} from "@/lib/tailor/storage";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Tailored CV Print",
  robots: { index: false, follow: false },
};

type PrintPageProps = {
  searchParams: Promise<{ app?: string; payload?: string }>;
};

export default async function TailoredPrintPage({ searchParams }: PrintPageProps) {
  const { app, payload } = await searchParams;
  const { resume, variants } = loadResumeData();

  let model;
  try {
    if (app) {
      const override = loadApplicationOverride(app, resume, variants);
      model = resolveTailoredResume(resume, variants, override);
    } else if (payload) {
      const parsed = decodeOverridePayload(payload);
      model = resolveTailoredResume(resume, variants, parsed);
    } else {
      notFound();
    }
  } catch {
    notFound();
  }

  return (
    <main className="cv-shell cv-shell--print" data-cv-app="cv-as-code">
      <ResumeDocument resume={model} />
    </main>
  );
}
