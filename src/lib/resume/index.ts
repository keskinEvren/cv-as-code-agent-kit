export {
  hasLocalResumeOverride,
  loadResume,
  loadResumeData,
  loadTemplateResumeData,
  loadVariants,
} from "./load";
export { resolveVariant } from "./resolve";
export type { Resume, SectionId, Variant, VariantsData } from "./schema";
export type { ResolvedResume } from "./view-model";
export { ResumeDataError, validateResume, validateVariants } from "./validation";
