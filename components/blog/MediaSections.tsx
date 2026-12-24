"use client";

/*
 * MediaSections — the library's numbers and the YouTube hub (#videos).
 * Videos show a thumbnail first; the youtube-nocookie iframe mounts only
 * after a click (see the privacy page).
 *
 * ═══ components/blog/MediaSections.tsx (#videos, blog part of the home page) ═══
 * Videos and playlists → data/youtube.ts, picked and trimmed at build time
 * in lib/library-data.ts (blogMedia) and handed in with /library.json — so
 * the full video data never ships here as code. (blogFeaturedYoutubeVideo first,
 * then blogYoutubeVideos newest first). The blog shows the first VIDEO_PAGE;
 * every video is on /videos (app/videos/page.tsx), so it is not repeated here.
 * Thumbnails come from YouTube (lib/seo.ts → youtubeThumb).
 */

import { memo, useCallback, useState } from "react";
import Image from "next/image";
import Link from "@/components/ui/SiteLink";
import { Play, ExternalLink, ListVideo, FileText, ArrowRight } from "lucide-react";
import { CardEffects, TiltCard } from "@/components/ui/Motion";
import { CountUp } from "@/components/ui/CountUp";
import SectionHeader from "@/components/ui/SectionHeader";
import { Youtube } from "@/components/ui/BrandIcons";
import { formatDate, markLoaded, YOUTUBE_CHANNEL_URL } from "@/lib/shared";
import type { BlogMedia, LibraryCounts } from "@/lib/library-data";
import { btnOutline } from "@/components/ui/kit";
import CounterChip from "@/components/ui/CounterChip";
import FadeIn from "@/components/ui/FadeIn";
import { useLang } from "@/lib/use-lang";
import type { Tr } from "@/lib/i18n";


/* The library's numbers strip (counts computed at build time, passed in) */
const statsOf = (counts: LibraryCounts, tr: Tr) => [
  { value: counts.total, label: tr("Total cases", "قضية") },
  { value: counts.withScreenshots, label: tr("With screenshots", "قضية بصورها") },
  { value: counts.screenshots, label: tr("Screenshot assets", "صورة دليل") },
];

const Embed = memo(function Embed({
  id,
  src,
  thumb,
  title,
  label,
  active,
  onActivate,
}: {
  id: string;
  src: string;
  thumb: string;
  title: string;
  label: string;
  active: boolean;
  onActivate: (key: string) => void;
}) {
  return (
    <div className="relative aspect-video overflow-hidden border-b border-foreground/5 bg-background">
      {active ? (
        <iframe src={src} title={title} loading="lazy" allowFullScreen className="absolute inset-0 h-full w-full" />
      ) : (
        <button type="button" onClick={() => onActivate(id)} className="group/play absolute inset-0 block h-full w-full" aria-label={`${label}: ${title}`}>
          <Image
            src={thumb}
            alt=""
            fill
            sizes="(max-width: 768px) 100vw, 33vw"
            loading="lazy"
            decoding="async"
            fetchPriority="low"
            unoptimized
            onLoad={markLoaded}
            onError={markLoaded}
            className="img-fade object-cover grayscale group-hover/play:grayscale-0 group-hover/play:scale-105 transition duration-500"
          />
          <div className="absolute inset-0 bg-primary/10 mix-blend-multiply group-hover/play:opacity-0 transition-opacity duration-300" />
          <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center gap-2 px-5 py-3 bg-primary text-white font-mono text-[0.625rem] font-black uppercase tracking-[0.2em] transition-transform duration-300 group-hover/play:scale-105">
            <Play size={13} fill="currentColor" /> {label}
          </span>
        </button>
      )}
    </div>
  );
});

export default function MediaSections({ counts, media }: { counts: LibraryCounts; media: BlogMedia }) {
  const { tr, lang } = useLang();
  /* The featured video first, then the newest (the rest are on /videos) */
  const { videos, playlists, total } = media;
  const stats = statsOf(counts, tr);
  /* Which embeds were clicked (the iframe replaces the thumbnail) */
  const [activeEmbeds, setActiveEmbeds] = useState<Record<string, boolean>>({});
  const onActivateEmbed = useCallback((key: string) => {
    setActiveEmbeds((c) => ({ ...c, [key]: true }));
  }, []);

  return (
    <>
      {/* Numbers strip */}
      <section aria-label={tr("Library in numbers", "المكتبة بالأرقام")} className="relative">
        <div className="grid grid-cols-1 sm:grid-cols-3 border border-foreground/10 bg-surface/50 divide-y sm:divide-y-0 sm:divide-x divide-foreground/5">
          {stats.map((s, i) => (
            <FadeIn y={16} duration={0.55} delay={i * 0.07} key={s.label} className="px-6 py-5 flex items-center gap-4">
              <span className="font-mono text-xl md:text-2xl font-black text-accent tabular-nums">
                <CountUp target={s.value} />
              </span>
              <span className="font-mono text-[0.5625rem] uppercase tracking-[0.25em] text-foreground/60">{s.label}</span>
            </FadeIn>
          ))}
        </div>
      </section>

      {/* YouTube hub */}
      <section id="youtube" className="relative py-24 md:py-32 overflow-hidden" aria-label={tr("YouTube hub", "قسم اليوتيوب")}>
        <div className="relative z-10">
          <SectionHeader
            eyebrow={tr("Videos // Watch & learn", "فيديوهات // شاهد وتعلّم")}
            japanese="動画"
            titleA={tr("Watch &", "شاهد")}
            titleB={tr("Learn.", "وتعلّم.")}
            description={tr("Prefer watching to reading? The same topics explained on video, step by step: monitoring systems, malware analysis, web security and security-management basics.", "تفضّل المشاهدة على القراءة؟ الموضوعات نفسها مشروحة بالفيديو خطوة بخطوة: أنظمة المراقبة، وتحليل البرمجيات الخبيثة، وأمن الويب، وأساسيات إدارة الأمن.")}
            aside={
              <div className="flex flex-col items-start gap-4">
                <CounterChip stats={[{ value: String(total), label: tr("Videos indexed", "فيديو") }]} />
                <div className="flex flex-wrap gap-3">
                  {/* Every video on one page (app/videos/page.tsx) */}
                  <Link href="/videos" className={btnOutline}>
                    <Play size={13} /> {tr("All videos", "كل الفيديوهات")}
                  </Link>
                  <a href={YOUTUBE_CHANNEL_URL} target="_blank" rel="noopener noreferrer" className={btnOutline}>
                    <Youtube size={13} /> {tr("Open the channel", "افتح القناة")}
                  </a>
                </div>
              </div>
            }
          />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {videos.map((video, idx) => (
                <FadeIn y={32} duration={0.7} delay={(idx % 3) * 0.1} key={video.videoId} className="flex">
                  <TiltCard className="spotlight group relative w-full flex flex-col bg-surface/60 border border-foreground/5 hover:border-primary/40 transition-colors duration-300 overflow-hidden">
                    <CardEffects index={idx + 1} />
                    <Embed
                      id={`video-${video.videoId}`}
                      src={`https://www.youtube-nocookie.com/embed/${video.videoId}`}
                      thumb={`https://i.ytimg.com/vi/${video.videoId}/hqdefault.jpg`}
                      title={video.title}
                      label={tr("Play", "تشغيل")}
                      active={Boolean(activeEmbeds[`video-${video.videoId}`])}
                      onActivate={onActivateEmbed}
                    />
                    <div className="flex flex-col flex-1 p-6">
                      <span className="flex items-center gap-3 mb-2">
                        {video.publishedAt && (
                          <span className="font-mono text-[0.5625rem] uppercase tracking-[0.3em] text-tertiary">
                            {formatDate(video.publishedAt, lang)}
                          </span>
                        )}
                      </span>
                      <h3 className="font-display text-lg font-black uppercase tracking-tight text-foreground leading-tight mb-5">
                        {/* The video's own page (app/videos/[slug]) */}
                        <Link href={video.href ?? "/videos"} className="hover:text-primary-ink transition-colors duration-300">
                          {video.title}
                        </Link>
                      </h3>
                      {video.description && (
                        <p className="mb-5 text-sm text-foreground/60 font-light leading-relaxed">{video.description}</p>
                      )}
                      {video.tags && video.tags.length > 0 && (
                        <ul className="mb-6 flex flex-wrap gap-2" aria-label={tr(`${video.title} topics`, `موضوعات الفيديو: ${video.title}`)}>
                          {video.tags.slice(0, 6).map((tag) => (
                            <li key={tag} className="px-2 py-1 font-mono text-[0.5625rem] uppercase tracking-[0.12em] text-tertiary bg-tertiary/10 border border-tertiary/20">
                              {tag}
                            </li>
                          ))}
                        </ul>
                      )}
                      <div className="mt-auto flex flex-wrap gap-3">
                        <Link href={video.href ?? "/videos"} className={`${btnOutline} w-fit`}>
                          <Play size={13} /> {tr("Video page", "صفحة الفيديو")}
                        </Link>
                        <a href={`https://youtu.be/${video.videoId}`} target="_blank" rel="noopener noreferrer" className={`${btnOutline} w-fit`}>
                          <ExternalLink size={13} /> {tr("Watch on YouTube", "شاهد على YouTube")}
                        </a>
                        {video.caseId && (
                          <Link href={`/blog/${video.caseId}`} className={`${btnOutline} w-fit`}>
                            <FileText size={13} /> {tr("The case", "القضية")}
                          </Link>
                        )}
                      </div>
                    </div>
                  </TiltCard>
                </FadeIn>
              ))}
          </div>

          {total > videos.length && (
            <div className="mt-14 flex justify-center">
              <Link
                href="/videos"
                className="group flex items-center gap-3 px-8 py-4 border border-foreground/15 border-s-2 border-s-primary bg-foreground/[0.02] text-foreground font-mono font-bold uppercase tracking-widest text-sm transition duration-300 hover:border-primary hover:bg-primary/10"
              >
                {tr(`All ${total} videos`, `كل الفيديوهات (${total})`)}
                <ArrowRight size={14} className="text-primary-ink transition-transform duration-300 group-hover:translate-x-[1.7px]" aria-hidden="true" />
              </Link>
            </div>
          )}

          {playlists.length > 0 && (
            <div className="mt-24">
              <div className="mb-10 flex flex-wrap items-center gap-4">
                <div className="w-12 h-[2px] bg-primary" aria-hidden="true" />
                <h3 id="blog-playlists-title" className="text-primary-ink text-[0.6875rem] font-mono font-bold tracking-[0.35em] uppercase">
                  {tr("Playlists", "قوائم التشغيل")}
                </h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {playlists.map((playlist, idx) => (
                  <FadeIn
                    y={24}
                    duration={0.65}
                    delay={idx * 0.08}
                    key={playlist.playlistId}
                    className="group spotlight spotlight-blue relative bg-surface/60 border border-foreground/5 hover:border-tertiary/50 transition-colors duration-300 flex flex-col overflow-hidden"
                  >
                    <Embed
                      id={`playlist-${playlist.playlistId}`}
                      src={`https://www.youtube-nocookie.com/embed/videoseries?list=${playlist.playlistId}`}
                      thumb={`https://i.ytimg.com/vi/${playlist.thumbnailVideoId}/hqdefault.jpg`}
                      title={playlist.title}
                      label={tr("Play playlist", "تشغيل القائمة")}
                      active={Boolean(activeEmbeds[`playlist-${playlist.playlistId}`])}
                      onActivate={onActivateEmbed}
                    />
                    <div className="flex flex-col flex-1 p-6">
                      <div className="flex items-center justify-between gap-3 mb-3">
                        <h4 className="font-display text-lg font-black uppercase tracking-tight text-foreground group-hover:text-tertiary transition-colors duration-300">
                          {playlist.title}
                        </h4>
                        <ListVideo size={14} className="shrink-0 text-foreground/25 group-hover:text-tertiary transition-colors duration-300" />
                      </div>
                      {playlist.description && (
                        <p className="text-sm text-foreground/60 font-light leading-relaxed mb-5 line-clamp-3">{playlist.description}</p>
                      )}
                      <div className="mb-5 flex flex-wrap items-center gap-2">
                        {playlist.videoCount && (
                          <span className="px-2 py-1 font-mono text-[0.5625rem] uppercase tracking-[0.15em] text-accent bg-accent/10 border border-accent/20">
                            {tr(`${playlist.videoCount} ${playlist.videoCount === 1 ? "video" : "videos"}`, `${playlist.videoCount} فيديو`)}
                          </span>
                        )}
                        {playlist.tags?.slice(0, 4).map((tag) => (
                          <span key={tag} className="px-2 py-1 font-mono text-[0.5625rem] uppercase tracking-[0.12em] text-foreground/60 bg-foreground/[0.04] border border-foreground/10">
                            {tag}
                          </span>
                        ))}
                      </div>
                      <a href={playlist.sourceUrl} target="_blank" rel="noopener noreferrer" className={`${btnOutline} mt-auto w-fit`}>
                        <ExternalLink size={13} /> {tr("Open playlist", "افتح القائمة")}
                      </a>
                    </div>
                  </FadeIn>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
