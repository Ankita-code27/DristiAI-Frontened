/**
 * screeningCategories.js
 * ----------------------
 * Single source of truth for DR risk category labels, tones, and copy.
 *
 * These grades/labels are placeholders matching a common DR grading
 * scheme (ICDR-style) — NOT asserted as the final, medically validated
 * label set. When the real AI model is connected, update CATEGORIES
 * below to match its actual output classes. Every screen in the app
 * reads from here rather than hardcoding labels, so that's the only
 * place that needs to change.
 */

export const CATEGORIES = [
  {
    grade: 0,
    label: 'No concerning findings',
    shortLabel: 'No DR',
    tone: 'success',
    referable: false,
    recommendation: 'Routine annual screening recommended.',
  },
  {
    grade: 1,
    label: 'Mild risk',
    shortLabel: 'Mild',
    tone: 'success',
    referable: false,
    recommendation: 'Routine annual screening recommended.',
  },
  {
    grade: 2,
    label: 'Moderate risk',
    shortLabel: 'Moderate',
    tone: 'amber',
    referable: true,
    recommendation: 'Further evaluation recommended within 4 weeks.',
  },
  {
    grade: 3,
    label: 'High risk',
    shortLabel: 'Severe',
    tone: 'danger',
    referable: true,
    recommendation: 'Specialist referral recommended within 2 weeks.',
  },
  {
    grade: 4,
    label: 'High risk — urgent',
    shortLabel: 'Proliferative',
    tone: 'danger',
    referable: true,
    recommendation: 'Urgent specialist referral recommended.',
  },
];

export function getCategory(grade) {
  return CATEGORIES.find((c) => c.grade === grade) ?? CATEGORIES[0];
}

export const REFERRAL_PRIORITIES = ['Routine', 'Priority', 'Urgent'];

export const REFERRAL_DESTINATIONS = [
  'Ophthalmologist',
  'Eye Care Centre',
  'District Hospital',
  'Specialist Clinic',
];

export const REFERRAL_STATUSES = ['Pending', 'Accepted', 'Completed', 'Follow-up Required'];

/** Standard disclaimer copy — reused verbatim wherever a result is shown. */
export const AI_DISCLAIMER =
  'AI-assisted screening only. Final clinical decisions should be made by a qualified healthcare professional.';

export const CONFIDENCE_TOOLTIP =
  "Model confidence reflects the model's confidence in its predicted category. It is not a measure of medical certainty.";

export const XAI_DISCLAIMER =
  'The highlighted regions indicate areas that contributed strongly to the model\u2019s prediction. This does not confirm the presence of a specific lesion and does not replace clinical judgment.';
