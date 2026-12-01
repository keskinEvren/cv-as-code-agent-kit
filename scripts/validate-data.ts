import {
  hasLocalResumeOverride,
  loadResumeData,
  loadTemplateResumeData,
} from "../src/lib/resume";

const template = loadTemplateResumeData();
console.log(
  `Validated template data: ${template.resume.work.length} work items, ${template.resume.projects.length} projects, ${template.variants.variants.length} variants.`,
);

if (hasLocalResumeOverride()) {
  const local = loadResumeData();
  console.log(
    `Validated local override data: ${local.resume.work.length} work items, ${local.resume.projects.length} projects, ${local.variants.variants.length} variants.`,
  );
}
