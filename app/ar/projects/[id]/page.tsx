/* ═══ app/projects/[id]/page.tsx in Arabic  ( URL: /ar/projects/<id> ) — see components/layout/ArabicPage.tsx ═══ */

import ToolPage from "@/app/projects/[id]/page";
import ArabicPage, { arabicMetadata, type ArabicPageInfo } from "@/components/layout/ArabicPage";
import { arabic } from "@/lib/arabic";
import { PORTFOLIO_DATA } from "@/data/portfolio-data";
import { arabicShareImage } from "@/lib/og";

export { generateStaticParams } from "@/app/projects/[id]/page";
export const dynamicParams = false;

type Props = { params: Promise<{ id: string }> };

function info(id: string): ArabicPageInfo | null {
  const p = PORTFOLIO_DATA.work.find((w) => w.id === id);
  if (!p) return null;
  return {
    path: `/projects/${p.id}`,
    title: `${p.title} — ${arabic(p.tagline).replace(/\.$/, "")} | أحمد عماد نصر`,
    description: `${p.title}: ${arabic(p.tagline)} ${arabic(p.problem)}`.slice(0, 300),
    name: p.title,
  };
}

export async function generateMetadata({ params }: Props) {
  const id = (await params).id;
  const page = info(id);
  return page ? arabicMetadata({ ...page, keywords: [page.name!, `${page.name} GitHub`], share: arabicShareImage(`tool-${id}`, page.title) }) : {};
}

export default async function ArabicToolPage({ params }: Props) {
  const page = info((await params).id);
  if (!page) return null;
  return (
    <ArabicPage {...page}>
      <ToolPage params={params} />
    </ArabicPage>
  );
}
