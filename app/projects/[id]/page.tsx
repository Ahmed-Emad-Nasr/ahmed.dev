/*
 * ═══ app/projects/[id]/page.tsx — one tool I wrote  ( URL: /projects/<id> ) ═══
 *
 * /projects/cybersuite, /projects/webp-converter: what the tool does, how to
 * install and run it, a sample of its output, screenshots and the GitHub
 * link — so the tool shows up in search under its own name.
 *
 * Edit the text in data/tools.ts; the title, tagline, stack and GitHub link
 * come from the project's entry in data/portfolio-data.ts.
 */

import type { Metadata } from "next";
import Image from "next/image";
import Link from "@/components/ui/SiteLink";
import { notFound } from "next/navigation";
import { Check, Terminal } from "lucide-react";
import PageShell from "@/components/layout/PageShell";
import BackCrumb from "@/components/layout/BackCrumb";
import SectionHeader from "@/components/ui/SectionHeader";
import FadeIn from "@/components/ui/FadeIn";
import { Github } from "@/components/ui/BrandIcons";
import { btnOutline, cardSurface, chipNeutral, ctaPrimary, ctaSecondary } from "@/components/ui/kit";
import { PORTFOLIO_DATA } from "@/data/portfolio-data";
import { TOOL_PAGES, toolPageById } from "@/data/tools";
import { normalizePublicHref } from "@/lib/shared";
import { absoluteUrl } from "@/lib/site";
import { pageShareImage } from "@/lib/og";
import { pageMetadata } from "@/lib/page-meta";
import { KEYWORDS, PERSON_REF, WEBSITE_ID, breadcrumbs, jsonLd, pageKeywords } from "@/lib/seo";
import { getLang, getT, localized } from "@/lib/lang-server";

export const dynamicParams = false;

export function generateStaticParams() {
  return TOOL_PAGES.map((t) => ({ id: t.id }));
}

function find(id: string) {
  const tool = toolPageById(id);
  const project = PORTFOLIO_DATA.work.find((w) => w.id === id);
  if (!tool || !project) return null;
  const title = `${project.title} — ${project.tagline.replace(/\.$/, "")} | Ahmed Emad Nasr`;
  const description = `${project.title}, an open-source ${project.stack[0]} tool by Ahmed Emad Nasr. ${project.tagline} What it does, how to install and run it, and the code on GitHub.`;
  return { tool, project, title, description };
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const found = find((await params).id);
  if (!found) return { title: "Tool not found" };
  const { project, title, description } = found;
  return pageMetadata({
    title,
    description,
    path: `/projects/${project.id}`,
    keywords: pageKeywords([project.title, `${project.title} GitHub`, ...project.stack], KEYWORDS.tools),
    share: pageShareImage(`tool-${project.id}`, `${project.title} — Ahmed Emad Nasr`),
  });
}

/* "# a comment" lines in the install steps are drawn dimmer */
const isComment = (line: string) => line.startsWith("#");

export default async function ToolPage({ params }: { params: Promise<{ id: string }> }) {
  const tr = getT();
  const found = find((await params).id);
  if (!found) notFound();
  const { title, description } = found;
  const tool = localized(found.tool);
  const project = localized(found.project);
  const url = absoluteUrl(`/projects/${project.id}`);
  const github = project.links.github;

  const structuredData = jsonLd({
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${url}#page`,
        url,
        name: title,
        description,
        inLanguage: "en",
        isPartOf: { "@id": WEBSITE_ID },
        mainEntity: { "@id": `${url}#software` },
      },
      {
        "@type": "SoftwareApplication",
        "@id": `${url}#software`,
        name: project.title,
        description: tool.about,
        url,
        applicationCategory: project.id === "cybersuite" ? "SecurityApplication" : project.type === "platform" ? "EducationalApplication" : "MultimediaApplication",
        operatingSystem: tool.os,
        softwareRequirements: tool.requirements.join(", "),
        featureList: tool.features,
        author: PERSON_REF,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        /* an SPDX id ("MIT") links to its licence; a notice ("All rights reserved") is not a licence URL */
        ...(tool.license && !/\s/.test(tool.license) ? { license: `https://opensource.org/licenses/${tool.license}` } : {}),
        ...(tool.license && /\s/.test(tool.license) ? { copyrightNotice: tool.license } : {}),
        ...(project.links.live ? { installUrl: project.links.live } : {}),
        ...(github ? { sameAs: github } : {}),
        ...(tool.screenshots?.length ? { screenshot: tool.screenshots.map((s) => absoluteUrl(s.src)) } : {}),
      },
      ...(github
        ? [
            {
              "@type": "SoftwareSourceCode",
              "@id": `${url}#code`,
              name: project.title,
              codeRepository: github,
              programmingLanguage: project.stack[0],
              author: PERSON_REF,
              targetProduct: { "@id": `${url}#software` },
            },
          ]
        : []),
      breadcrumbs([
        ["Ahmed Emad Nasr", absoluteUrl("/")],
        ["Projects", absoluteUrl("/#work")],
        [project.title, url],
      ]),
    ],
  });

  const others = TOOL_PAGES.filter((t) => t.id !== project.id).flatMap((t) => {
    const p = PORTFOLIO_DATA.work.find((w) => w.id === t.id);
    return p ? [p] : [];
  });

  return (
    <PageShell>
      {getLang() === "en" && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: structuredData }} />}
      <article className="relative px-6 md:px-20 pt-36 md:pt-44 pb-24 overflow-hidden">
        <div className="max-w-6xl mx-auto relative z-10">
          <BackCrumb href="/#work" label={tr("All projects", "كل المشاريع")} current={tr("Tool", "أداة")} />
          <SectionHeader
            as="h1"
            eyebrow={tr(
              `Ahmed Emad Nasr // ${project.status === "live" ? "Live platform" : "Open-source tool"} · ${project.platform} · ${project.year}`,
              `أحمد عماد نصر // ${project.status === "live" ? "منصة تعمل" : "أداة مفتوحة المصدر"} · ${project.platform} · ${project.year}`,
            )}
            japanese={tool.japanese}
            titleA={project.title}
            titleB={tool.headline}
            size="default"
            className="[&_h1]:[overflow-wrap:anywhere] [&_h1]:hyphens-auto"
            description={tool.about}
            aside={
              project.links.live ? (
                <div className="flex flex-wrap gap-3">
                  <a href={project.links.live} target="_blank" rel="noopener noreferrer" className={ctaPrimary}>
                    {tr("Open the live site", "افتح الموقع")}
                    <span className="sr-only">{tr(" (opens in a new tab)", " (في تبويب جديد)")}</span>
                  </a>
                  {github && (
                    <a href={github} target="_blank" rel="noopener noreferrer" className={ctaSecondary}>
                      <Github size={16} /> {tr("The code on GitHub", "الكود على GitHub")}
                      <span className="sr-only">{tr(" (opens GitHub)", " (يفتح GitHub)")}</span>
                    </a>
                  )}
                </div>
              ) : github ? (
                <a href={github} target="_blank" rel="noopener noreferrer" className={ctaPrimary}>
                  <Github size={16} /> {tr("The code on GitHub", "الكود على GitHub")}
                  <span className="sr-only">{tr(" (opens GitHub)", " (يفتح GitHub)")}</span>
                </a>
              ) : undefined
            }
          />

          <ul className="mb-16 flex flex-wrap gap-2" aria-label={tr("Built with", "بُنيت باستخدام")}>
            {project.stack.map((s) => (
              <li key={s} className={chipNeutral}>
                {s}
              </li>
            ))}
          </ul>

          {tool.screenshots && tool.screenshots.length > 0 && (
            <section className="mb-16 grid grid-cols-1 md:grid-cols-2 gap-6" aria-label={tr("Screenshots", "صور")}>
              {tool.screenshots.map((s) => (
                <figure key={s.src} className="border border-foreground/10 bg-surface">
                  {/* Opens the picture itself: the text in it is small on a phone */}
                  <a href={normalizePublicHref(s.src)} target="_blank" rel="noopener noreferrer" className="group/shot relative block aspect-[16/10] overflow-hidden">
                    <Image src={normalizePublicHref(s.src)} alt="" fill unoptimized sizes="(max-width: 768px) 100vw, 50vw" className="object-cover object-top transition-transform duration-500 group-hover/shot:scale-[1.03]" />
                    <span className="sr-only">{tr("Open the full picture:", "افتح الصورة كاملة:")} {s.alt}</span>
                  </a>
                  <figcaption className="px-5 py-3 border-t border-foreground/10 text-sm text-foreground/70 leading-relaxed" aria-hidden="true">{s.alt}</figcaption>
                </figure>
              ))}
            </section>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <FadeIn className={`${cardSurface} p-7 md:p-9`}>
              <h2 className="font-mono text-[0.625rem] font-bold uppercase tracking-[0.3em] text-primary-ink">{tr("What it does", "ماذا تفعل")}</h2>
              <ul className="mt-6 space-y-3">
                {tool.features.map((f) => (
                  <li key={f} className="flex gap-3 text-sm md:text-[0.9375rem] text-foreground/80 leading-relaxed">
                    <Check size={16} className="mt-0.5 shrink-0 text-primary-ink" aria-hidden="true" />
                    {f}
                  </li>
                ))}
              </ul>
              <h2 className="mt-10 font-mono text-[0.625rem] font-bold uppercase tracking-[0.3em] text-tertiary">{tr("You need", "ما تحتاجه")}</h2>
              <ul className="mt-4 flex flex-wrap gap-2">
                {tool.requirements.map((r) => (
                  <li key={r} className={chipNeutral}>
                    {r}
                  </li>
                ))}
              </ul>
            </FadeIn>

            <FadeIn delay={0.1} className="flex flex-col gap-8 min-w-0">
              <section className={`${cardSurface} p-7 md:p-9`} aria-labelledby="tool-install">
                <h2 id="tool-install" className="flex items-center gap-2 font-mono text-[0.625rem] font-bold uppercase tracking-[0.3em] text-primary-ink">
                  <Terminal size={14} aria-hidden="true" /> {tr("Install and run", "التثبيت والتشغيل")}
                </h2>
                {/* tabIndex: a box that scrolls sideways must be reachable by keyboard */}
                <pre dir="ltr" tabIndex={0} aria-label={tr("Install commands", "أوامر التثبيت")} className="mt-6 overflow-x-auto bg-background border border-foreground/10 p-5 font-mono text-xs leading-relaxed">
                  <code>
                    {tool.install.map((line) => (
                      <span key={line} className={`block ${isComment(line) ? "text-foreground/65" : "text-foreground/85"}`}>
                        {isComment(line) ? line : `$ ${line}`}
                      </span>
                    ))}
                  </code>
                </pre>
                {tool.examples && tool.examples.length > 0 && (
                  <dl className="mt-6 space-y-4">
                    {tool.examples.map((e) => (
                      <div key={e.command}>
                        <dt className="font-mono text-[0.5625rem] uppercase tracking-[0.2em] text-foreground/60">{e.label}</dt>
                        <dd dir="ltr" tabIndex={0} className="mt-1.5 overflow-x-auto">
                          <code className="block whitespace-pre font-mono text-xs text-foreground/85">$ {e.command}</code>
                        </dd>
                      </div>
                    ))}
                  </dl>
                )}
              </section>

              {tool.sampleOutput && (
                <section className={`${cardSurface} p-7 md:p-9`} aria-labelledby="tool-output">
                  <h2 id="tool-output" className="font-mono text-[0.625rem] font-bold uppercase tracking-[0.3em] text-tertiary">
                    {tr("What it prints", "ما تطبعه الأداة")}
                  </h2>
                  <pre dir="ltr" tabIndex={0} aria-label={tr("Sample output", "مثال على المخرجات")} className="mt-6 overflow-x-auto bg-background border border-foreground/10 p-5 font-mono text-xs leading-relaxed text-foreground/80">
                    <code>{tool.sampleOutput}</code>
                  </pre>
                </section>
              )}
            </FadeIn>
          </div>

          {others.length > 0 && (
            <nav className="mt-24 flex flex-wrap items-center gap-4" aria-label={tr("Other tools", "أدوات أخرى")}>
              <span className="font-mono text-[0.625rem] uppercase tracking-[0.3em] text-foreground/60">{tr("More tools:", "أدوات أخرى:")}</span>
              {others.map((p) => (
                <Link key={p.id} href={`/projects/${p.id}`} className={btnOutline}>
                  {p.title}
                </Link>
              ))}
            </nav>
          )}
        </div>
      </article>
    </PageShell>
  );
}
