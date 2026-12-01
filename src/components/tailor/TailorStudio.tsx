"use client";

import { useMemo, useState } from "react";

import { ResumeDocument } from "@/components/resume/ResumeDocument";
import { VariantNavigation } from "@/components/resume/VariantNavigation";
import { formatCoverLetterMarkdown } from "@/lib/tailor";
import type { LoadedApplication } from "@/lib/tailor/storage";

type TailorStudioProps = {
  applications: LoadedApplication[];
  initialSlug: string;
  variants: Array<{ id: string; label: string }>;
};

type PreviewTab = "cv" | "cover" | "linkedin";

export function TailorStudio({
  applications,
  initialSlug,
  variants,
}: TailorStudioProps) {
  const [selectedSlug, setSelectedSlug] = useState(initialSlug);
  const [activeTab, setActiveTab] = useState<PreviewTab>("cv");
  const [copiedLabel, setCopiedLabel] = useState<string | null>(null);
  const [isExportingPdf, setIsExportingPdf] = useState(false);

  const active = useMemo(
    () =>
      applications.find(({ slug }) => slug === selectedSlug) ?? applications[0],
    [applications, selectedSlug],
  );

  function selectApplication(slug: string) {
    setSelectedSlug(slug);
    const url = new URL(window.location.href);
    url.searchParams.set("app", slug);
    window.history.replaceState(null, "", url.toString());
  }

  async function copyText(label: string, text: string) {
    await navigator.clipboard.writeText(text);
    setCopiedLabel(label);
    window.setTimeout(() => {
      setCopiedLabel((current) => (current === label ? null : current));
    }, 2000);
  }

  async function handleDownloadPdf() {
    if (!active) return;
    setIsExportingPdf(true);
    try {
      const response = await fetch("/api/tailor/pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ override: active.override }),
      });
      if (!response.ok) {
        throw new Error("PDF export failed");
      }
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `${active.slug}-cv.pdf`;
      anchor.click();
      URL.revokeObjectURL(url);
    } catch {
      window.print();
    } finally {
      setIsExportingPdf(false);
    }
  }

  if (!active) {
    return (
      <main className="cv-shell" data-cv-app="cv-as-code">
        <div className="tailor-nonprint">
          <VariantNavigation activeVariantId="tailor" variants={variants} />
        </div>
        <section className="tailor-doc-card">
          <h1>No tailored applications yet</h1>
          <p>
            Paste a job description to your local agent (<code>skills/job-tailor</code>) to
            generate <code>applications/&lt;company-role&gt;/</code>, then refresh this page.
          </p>
        </section>
      </main>
    );
  }

  const coverLetterMarkdown = formatCoverLetterMarkdown(active.override);

  return (
    <main className="cv-shell" data-cv-app="cv-as-code">
      <div className="tailor-nonprint">
        <VariantNavigation activeVariantId="tailor" variants={variants} />

        <div className="tailor-bar">
          <div className="tailor-bar__left">
            <label className="tailor-select">
              <span className="sr-only">Application</span>
              <select
                aria-label="Application"
                value={active.slug}
                onChange={(event) => selectApplication(event.target.value)}
              >
                {applications.map(({ slug, override }) => (
                  <option key={slug} value={slug}>
                    {override.company} — {override.role} ({override.language.toUpperCase()})
                  </option>
                ))}
              </select>
            </label>

            <div className="tailor-tabs" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "cv"}
                className={activeTab === "cv" ? "is-active" : ""}
                onClick={() => setActiveTab("cv")}
              >
                A4 CV
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "cover"}
                className={activeTab === "cover" ? "is-active" : ""}
                onClick={() => setActiveTab("cover")}
              >
                Cover Letter
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "linkedin"}
                className={activeTab === "linkedin" ? "is-active" : ""}
                onClick={() => setActiveTab("linkedin")}
              >
                LinkedIn DM
              </button>
            </div>
          </div>

          <div className="tailor-bar__actions">
            <button
              type="button"
              className="tailor-btn tailor-btn--primary"
              disabled={isExportingPdf}
              onClick={handleDownloadPdf}
            >
              {isExportingPdf ? "Exporting..." : "Download A4 PDF"}
            </button>
            <button
              type="button"
              className="tailor-btn"
              onClick={() => window.print()}
            >
              Print
            </button>
          </div>
        </div>
      </div>

      <div
        className={
          activeTab === "cv"
            ? "tailor-cv-frame"
            : "tailor-cv-frame tailor-cv-frame--hidden"
        }
      >
        <ResumeDocument resume={active.resolved} />
      </div>

      {activeTab === "cover" && (
        <section className="tailor-doc-card tailor-nonprint" aria-label="Cover Letter">
          <header className="tailor-doc-card__header">
            <div>
              <h2>
                {active.override.company} — {active.override.role}
              </h2>
              <p className="tailor-muted">
                applications/{active.slug}/cover-letter.md
              </p>
            </div>
            <button
              type="button"
              className="tailor-btn"
              onClick={() => copyText("cover", coverLetterMarkdown)}
            >
              {copiedLabel === "cover" ? "Copied!" : "Copy Cover Letter"}
            </button>
          </header>

          <div className="tailor-letter">
            <p>{active.override.coverLetter.greeting}</p>
            {active.override.coverLetter.paragraphs.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
            <p className="tailor-letter__signoff">
              {active.override.coverLetter.closing}
              <br />
              {active.override.coverLetter.signature}
            </p>
          </div>
        </section>
      )}

      {activeTab === "linkedin" && (
        <section className="tailor-doc-card tailor-nonprint" aria-label="LinkedIn DM">
          <header className="tailor-doc-card__header">
            <div>
              <h2>LinkedIn DM (3 Sentences Max)</h2>
              <p className="tailor-muted">
                applications/{active.slug}/linkedin-dm.md
              </p>
            </div>
          </header>

          <div className="tailor-dm">
            <div className="tailor-dm__item">
              <div className="tailor-dm__head">
                <strong>Türkçe</strong>
                <button
                  type="button"
                  className="tailor-btn"
                  onClick={() => copyText("tr", active.override.linkedinDm.tr)}
                >
                  {copiedLabel === "tr" ? "Copied!" : "Copy TR"}
                </button>
              </div>
              <p>{active.override.linkedinDm.tr}</p>
            </div>

            <div className="tailor-dm__item">
              <div className="tailor-dm__head">
                <strong>English</strong>
                <button
                  type="button"
                  className="tailor-btn"
                  onClick={() => copyText("en", active.override.linkedinDm.en)}
                >
                  {copiedLabel === "en" ? "Copied!" : "Copy EN"}
                </button>
              </div>
              <p>{active.override.linkedinDm.en}</p>
            </div>
          </div>
        </section>
      )}

      <p className="tailor-hint tailor-nonprint">
        Agent-first workflow: give a job description to your local agent (
        <code>skills/job-tailor</code>) to generate{" "}
        <code>applications/&lt;slug&gt;/</code>, or run{" "}
        <code>npm run tailor:pdf -- --app {active.slug}</code>.
      </p>
    </main>
  );
}
