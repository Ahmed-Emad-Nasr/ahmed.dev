/*
 * data/cv-contact.ts — written by scripts/sync-cv.mjs; don't edit by hand.
 *
 * The phone and e-mail read from the CV PDF (the rest of the reading is in
 * data/cv-from-pdf.ts). Kept apart because data/profile.ts — in the first
 * JavaScript of every page — needs only these two, not the whole CV.
 * null = not read yet; data/profile.ts then uses its own values.
 */

export const CV_CONTACT: { phone?: string; email?: string } | null = {
  "phone": "+20 101 397 2690",
  "email": "ahmed.em.nasr@gmail.com"
};
