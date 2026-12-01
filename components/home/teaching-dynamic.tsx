/*
 * The teaching pages' dynamic imports (app/teaching and app/ar/teaching) —
 * like components/home/dynamic.tsx, a server module: the sections render
 * into the HTML on the server, and only their client parts ship as code.
 * Kept apart from the home page's file: a page receives the code of every
 * dynamic() in the file it imports from.
 */

import dynamic from "next/dynamic";
import SectionSkeleton from "@/components/ui/SectionSkeleton";

export const TeachingSection = dynamic(() => import("@/components/home/TeachingSection"), { loading: () => <SectionSkeleton lines={3} /> });
export const StudentFeedback = dynamic(() => import("@/components/home/StudentFeedback"), { loading: () => <SectionSkeleton lines={3} /> });
