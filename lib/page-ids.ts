/*
 * lib/page-ids.ts — the address of each page and its JSON-LD @id, in one
 * place, so a page and the pages that point at it (the home page's
 * ProfilePage lists the blog and the gallery) always agree.
 */

import { absoluteUrl } from "@/lib/site";

export const BLOG_URL = absoluteUrl("/blog");
export const BLOG_ID = `${BLOG_URL}#blog`;
export const TEACHING_URL = absoluteUrl("/teaching");
export const TEACHING_ID = `${TEACHING_URL}#teaching`;
export const CV_URL = absoluteUrl("/cv");
export const CV_ID = `${CV_URL}#cv`;
export const VIDEOS_URL = absoluteUrl("/videos");
export const VIDEOS_ID = `${VIDEOS_URL}#videos`;
export const TEACHING_AR_URL = absoluteUrl("/ar/teaching");
export const TEACHING_AR_ID = `${TEACHING_AR_URL}#teaching`;
export const ATTACK_URL = absoluteUrl("/attack");
export const ATTACK_ID = `${ATTACK_URL}#attack`;
export const TRAINING_URL = absoluteUrl("/training");
export const TRAINING_ID = `${TRAINING_URL}#training`;
export const TRAINING_AR_URL = absoluteUrl("/ar/training");
export const TRAINING_AR_ID = `${TRAINING_AR_URL}#training`;
export const JOURNEY_URL = absoluteUrl("/journey");
export const JOURNEY_ID = `${JOURNEY_URL}#journey`;
export const LABS_URL = absoluteUrl("/labs");
export const LABS_ID = `${LABS_URL}#labs`;
export const DONATE_URL = absoluteUrl("/donate");
export const DONATE_AR_URL = absoluteUrl("/ar/donate");
export const GALLERY_URL = absoluteUrl("/gallery");
export const GALLERY_AR_URL = absoluteUrl("/ar/gallery");
export const GALLERY_ID = `${GALLERY_URL}#gallery`;
export const CERTIFICATES_URL = absoluteUrl("/certificates");
export const CERTIFICATES_AR_URL = absoluteUrl("/ar/certificates");
export const CERTIFICATES_ID = `${CERTIFICATES_URL}#certificates`;
