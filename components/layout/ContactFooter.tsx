"use client";

/*
 * ═══ components/layout/ContactFooter.tsx — the CONTACT section ═══
 *
 * The CONTACT section of the home page (#contact): big heading, e-mail with
 * copy button, social icons and the contact form. The blog and the gallery
 * follow it; the page's last line is FooterBar (app/page.tsx).
 *
 * HOW THE FORM SENDS: straight to Ahmed's inbox through Web3Forms
 * (data/contact-form.ts — GitHub Pages has no server of its own). The
 * visitor sees "sent" on the page, with the national-service note while it
 * applies. If that send fails (offline, the monthly limit, Web3Forms down)
 * it falls back to the old way: the visitor's own mail app opens with the
 * message filled in, and Gmail / "copy message" are offered too.
 *
 * HOW TO EDIT
 *   • E-mail, GitHub, LinkedIn, Wuzzuf, WhatsApp, YouTube… → PROFILE.contact
 *     in data/profile.ts.
 *   • Add / remove a social icon → the socialLinks array in ContactFooter.
 *   • Footer links → components/layout/FooterBar.tsx.
 */

import { useEffect, useState, type CSSProperties } from "react";
import { SERVICE, onService } from "@/data/status";
import { FORM_FROM_NAME, WEB3FORMS_ACCESS_KEY, WEB3FORMS_ENDPOINT } from "@/data/contact-form";
import {
  MessageCircle, ArrowUpRight, Mail, Copy, Check, BriefcaseBusiness, Send, User, MessageSquareText, ShieldCheck, GraduationCap, Handshake, Sparkles, Languages,
  type LucideIcon,
} from "lucide-react";
import { Github, Linkedin, Youtube, Instagram, Medium, Tiktok, XLogo } from "@/components/ui/BrandIcons";
import { SPOKEN_LANGUAGES } from "@/data/contributions";
import { PROFILE, PROFILE_AR } from "@/data/profile";
import { AUDIENCE_LABEL } from "@/lib/shared";
import { useCopyLink } from "@/lib/use-copy-link";
import FadeIn from "@/components/ui/FadeIn";
import CornerMarks from "@/components/ui/CornerMarks";
import Epigraph from "@/components/ui/Epigraph";
import IconTile from "@/components/ui/IconTile";
import { CONTACT_EPIGRAPH } from "@/data/epigraphs";
import DonationsCard from "@/components/layout/DonationsCard";
import { useLang } from "@/lib/use-lang";

const LANGUAGES_AR: Record<string, string> = { AR: "العربية: اللغة الأم", EN: "الإنجليزية: مستوى مهني" };

type Draft = { subject: string; body: string };

const EMAIL = PROFILE.contact.email;

/* The reasons, shown as chips (a radio group — the first one is the default) */
const REASONS: { value: string; ar: string; icon: LucideIcon }[] = [
  { value: "Job opportunity", ar: "فرصة عمل", icon: BriefcaseBusiness },
  { value: "GRC / security assessment", ar: "GRC / تقييم أمني", icon: ShieldCheck },
  { value: "Training / course", ar: "تدريب / دورة", icon: GraduationCap },
  { value: "Collaboration", ar: "تعاون", icon: Handshake },
  { value: "Other", ar: "أخرى", icon: Sparkles },
];

/* Shared look of the text fields: a boxed, sharp-edged input that lights up red */
const fieldBox =
  "w-full bg-foreground/[0.03] border border-foreground/10 ps-12 pe-4 py-3.5 font-mono text-base text-foreground placeholder:text-foreground/60 transition-colors duration-300 hover:border-foreground/25 focus:outline-none focus:border-primary focus:bg-primary/[0.04]";
/* The small numbered label above each field */
/* The icon inside a field: grey, and red while the field is focused (the wrapper is group/field) */
const fieldIcon =
  "pointer-events-none absolute start-4 top-[1.125rem] text-foreground/40 transition-colors duration-300 group-focus-within/field:text-primary-ink";
const fieldLabel = "mb-2 flex items-center gap-2 font-mono text-[0.625rem] font-bold uppercase tracking-[0.3em] text-foreground/60";

/* Gmail's web composer, prefilled — for visitors with no mail app set up,
   where a mailto: link silently does nothing. */
const gmailComposeUrl = ({ subject, body }: Draft) =>
  `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(EMAIL)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

export default function ContactFooter() {
  const { tr, ar } = useLang();
  const { state: emailCopy, copy: copyEmail } = useCopyLink();
  const { state: draftCopy, copy: copyDraft } = useCopyLink();
  /* The last message handed to the mail app — kept so the fallback panel
     can offer the same text another way. */
  const [draft, setDraft] = useState<Draft | null>(null);
  /* The stamp on the form: bumped on every send, shown for ~2 s */
  const [stamp, setStamp] = useState(0);
  const [stampText, setStampText] = useState("Sent");
  /* idle → sending → sent | (failed: the mail-app fallback below) */
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  useEffect(() => {
    if (!stamp) return;
    const t = window.setTimeout(() => setStamp(0), 2200);
    return () => window.clearTimeout(t);
  }, [stamp]);

  /* The social icon buttons — add one by copying an entry */
  const socialLinks = [
    /* brand: the border and a faint tint when you point at it */
    { name: "GitHub", icon: Github, href: `https://github.com/${PROFILE.contact.github}`, color: "text-primary-ink", brand: "var(--primary)" },
    { name: "LinkedIn", icon: Linkedin, href: `${PROFILE.contact.linkedin}`, color: "text-[#0077b5]", brand: "#0077b5", count: tr(`${AUDIENCE_LABEL.linkedinFollowers} followers`, `${AUDIENCE_LABEL.linkedinFollowers} متابع`) },
    { name: "Wuzzuf", icon: BriefcaseBusiness, href: PROFILE.contact.wuzzuf, color: "text-[#0055d9]", brand: "#0055d9" },
    { name: "WhatsApp", icon: MessageCircle, href: `https://wa.me/${PROFILE.contact.whatsapp}`, color: "text-[#25d366]", brand: "#25d366" },
    { name: "YouTube", icon: Youtube, href: PROFILE.contact.youtube, color: "text-[#ff0000]", brand: "#ff0000", count: tr(`${AUDIENCE_LABEL.youtubeSubscribers} subscribers`, `${AUDIENCE_LABEL.youtubeSubscribers} مشترك`) },
    { name: "Instagram", icon: Instagram, href: PROFILE.contact.instagram, color: "text-[#e1306c]", brand: "#e1306c" },
    { name: "X", icon: XLogo, href: `${PROFILE.contact.x}`, color: "text-foreground", brand: "var(--foreground)" },
    { name: "TikTok", icon: Tiktok, href: PROFILE.contact.tiktok, color: "text-foreground", brand: "#25f4ee" },
    { name: "Medium", icon: Medium, href: PROFILE.contact.medium, color: "text-foreground", brand: "var(--foreground)" },
  ];

  return (
    <section aria-label={tr("Contact", "التواصل")} className="relative bg-background pt-24 md:pt-32 pb-12 px-6 md:px-20 overflow-hidden border-t border-foreground/5">
      {/* Background Torii Silhouette */}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[140vw] h-[70vh] opacity-[0.02] pointer-events-none select-none z-0" aria-hidden="true">
        <svg viewBox="0 0 100 100" className="w-full h-full fill-foreground">
          <path d="M5,25 Q50,15 95,25 L95,32 Q50,22 5,32 Z M20,32 L20,100 M80,32 L80,100 M15,50 L85,50" />
        </svg>
      </div>


      <div className="max-w-7xl mx-auto relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-start">
          {/* Brand Column */}
          <div className="flex flex-col">
            <FadeIn y={30} duration={0.8}>
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-[2px] bg-primary" aria-hidden="true" />
                <span className="text-primary-ink font-mono text-[0.6875rem] tracking-[0.16em] uppercase font-bold">
                  {tr("The End of the Path", "نهاية الطريق")}
                </span>
              </div>

              {/* Sized to its column: the fixed text-9xl ran past the half-width
                  column into the form on every desktop width */}
              <h2 className="neon-title font-display text-[clamp(2rem,10.5vw,5rem)] lg:text-[clamp(3rem,4.8vw,8rem)] font-black uppercase leading-[0.8] mb-12 tracking-tighter">
                {tr("Forge", "لنعمل")} <br /> <span className="text-primary italic">{tr("Together.", "معًا.")}</span>
              </h2>
              {/* Between the dates in data/status.ts the reply-time promise gives
                  way to the national-service note; it comes back by itself */}
              <p className="mb-8 max-w-xl text-base md:text-lg text-foreground/60 font-light leading-relaxed" suppressHydrationWarning>
                {tr("Hiring for a security role, need a security review, or want training for your team?", "تبحث عن شخص لوظيفة أمنية، أو تحتاج إلى مراجعة أمنية، أو تدريب لفريقك؟")}{" "}
                {onService() ? tr(SERVICE.contact, SERVICE.contactAr) : tr("Send me a message — I reply within a day or two. E-mail is the fastest way to reach me.", "أرسل لي رسالة وسأرد خلال يوم أو يومين. البريد الإلكتروني أسرع طريقة للوصول إليّ.")}
              </p>

              {/* Direct email: the one channel a recruiter usually wants,
                  readable and copyable without opening anything. */}
              <div className="mb-6 flex flex-wrap items-stretch gap-3">
                <a
                  href={`mailto:${EMAIL}`}
                  className="group/row group flex min-w-0 items-center gap-3 py-2 ps-2 pe-5 border border-primary/30 bg-primary/[0.06] hover:border-primary transition-colors duration-300"
                >
                  <IconTile icon={Mail} />
                  <span dir="ltr" className="truncate font-mono text-sm text-foreground">{EMAIL}</span>
                </a>
                <button
                  type="button"
                  onClick={() => void copyEmail(EMAIL)}
                  className="flex items-center gap-2 px-4 py-3 border border-foreground/10 bg-foreground/5 hover:border-primary/40 font-mono text-[0.625rem] font-bold uppercase tracking-[0.15em] text-foreground/80 transition-colors duration-300"
                  aria-label={emailCopy === "done" ? tr("Email address copied", "تم نسخ البريد الإلكتروني") : tr("Copy email address", "انسخ البريد الإلكتروني")}
                >
                  {emailCopy === "done" ? <Check size={14} className="text-tertiary" aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
                  {emailCopy === "done" ? tr("Copied", "تم النسخ") : emailCopy === "error" ? tr("Copy failed", "تعذّر النسخ") : tr("Copy", "انسخ")}
                </button>
              </div>

              {/* Social Links  sharp-edged tags */}
              <div className="flex flex-wrap gap-3 mb-10">
                {socialLinks.map((social) => (
                  <a
                    key={social.name}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ "--brand": social.brand } as CSSProperties}
                    className="group flex items-center gap-3 px-5 py-3 bg-foreground/5 border border-foreground/10 hover:border-[var(--brand)] hover:bg-[color-mix(in_srgb,var(--brand)_8%,transparent)] transition duration-300 text-foreground/80 hover:text-foreground"
                  >
                    {/* Brand colour on the icon only: LinkedIn blue or YouTube
                        red as 10px text fell below 4.5:1 on the dark theme. */}
                    <social.icon size={18} className={social.color} aria-hidden="true" />
                    <span className="font-mono font-bold uppercase tracking-[0.15em] text-[0.625rem]">
                      {social.name}
                    </span>
                    {/* The audience count (AUDIENCE in lib/shared.ts) */}
                    {social.count && (
                      <span className="font-mono uppercase tracking-[0.15em] text-[0.5625rem] text-foreground/60">
                        {social.count}
                      </span>
                    )}
                    <ArrowUpRight
                      size={12}
                      className="opacity-0 group-hover:opacity-100 transition-opacity -translate-y-1 group-hover:translate-y-0"
                    />
                  </a>
                ))}
              </div>

              {/* Languages — data/languages.ts */}
              <div className="mt-8 flex flex-wrap items-center gap-3 font-mono text-[0.625rem] tracking-[0.25em] uppercase">
                <Languages size={15} className="text-primary-ink" aria-hidden="true" />
                {SPOKEN_LANGUAGES.map((l, i) => (
                  <span key={l.code} className="flex items-center gap-3">
                    {i > 0 && (
                      <span className="text-primary-ink" aria-hidden="true">
                        •
                      </span>
                    )}
                    <span className="text-foreground/60">
                      {tr(`${l.code}  ${l.level}`, LANGUAGES_AR[l.code] ?? l.code)}
                    </span>
                  </span>
                ))}
              </div>
            </FadeIn>
          </div>

          {/* Form column: the contact form, then the donations card — same card style */}
          <div className="flex flex-col gap-8">
          <div className="flex flex-col gap-4">
          <FadeIn y={24} duration={0.7} delay={0.1}>
            <Epigraph data={CONTACT_EPIGRAPH} />
          </FadeIn>
          {/* Mission Briefing style */}
          <FadeIn y={40} duration={0.8} delay={0.2}
            className="relative bg-surface/60 border border-foreground/5 p-8 md:p-12 group"
          >
            <CornerMarks />
            {/* The stamp: "Sent" when the message reached the inbox; "Ready
                to send" when the fallback opened the visitor's mail app
                (they still press send there). */}
            {/* key: each new stamp is a new element, so it lands again (CSS ui-stamp-in) */}
            {stamp > 0 && (
                <div
                  key={stamp}
                  aria-hidden="true"
                  className="ui-stamp-in pointer-events-none absolute end-6 top-6 z-20 border-2 border-primary px-4 py-2 font-mono text-[0.6875rem] font-black uppercase tracking-[0.35em] text-primary-ink bg-background/80"
                >
                  {stampText}
                </div>
            )}

            {/* Background mail icon */}
            <div className="absolute top-4 end-4 opacity-[0.04] group-hover:opacity-[0.08] transition-opacity pointer-events-none">
              <Mail size={120} className="text-primary-ink" />
            </div>

            {/* Briefing header */}
            <div className="group/row mb-8 flex items-start gap-4 pb-6 border-b border-foreground/10">
              <IconTile icon={Send} size="lg" />
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-6 h-[2px] bg-primary" aria-hidden="true" />
                  <span className="font-mono text-[0.6875rem] text-primary-ink tracking-[0.16em] uppercase font-bold">
                    {tr("Send a message", "أرسل رسالة")}
                  </span>
                </div>
                <h3 className="font-display text-3xl font-black mb-3 uppercase tracking-tight text-foreground">
                  {tr("Write to me", "راسلني")}
                </h3>
                <p className="font-mono text-[0.6875rem] text-foreground/60 tracking-wider">
                  {tr(`${PROFILE.availability} — training and collaborations welcome too.`, `${PROFILE_AR.availability}. وأرحّب أيضًا بالتدريب والتعاون.`)}
                </p>
              </div>
            </div>

            <form
              className="flex flex-col gap-6"
              onSubmit={async (e) => {
                e.preventDefault();
                if (status === "sending") return;
                const form = e.currentTarget;
                const formData = new FormData(form);
                /* Honeypot: people never see this field, bots fill it */
                if (formData.get("botcheck")) return;

                const name = formData.get("name")?.toString() || "";
                const email = formData.get("email")?.toString() || "";
                const type = formData.get("type")?.toString() || "project";
                const message = formData.get("message")?.toString() || "";
                const subject = `[${type}] Inquiry from ${name}`;
                const fullBody = `Sender: ${name} (${email})\nType: ${type}\n\n${message}`;

                /* 1. Straight to the inbox (Web3Forms) */
                setDraft(null);
                setStatus("sending");
                try {
                  const res = await fetch(WEB3FORMS_ENDPOINT, {
                    method: "POST",
                    headers: { "Content-Type": "application/json", Accept: "application/json" },
                    body: JSON.stringify({
                      access_key: WEB3FORMS_ACCESS_KEY,
                      subject,
                      from_name: FORM_FROM_NAME,
                      name,
                      email,
                      reason: type,
                      message,
                      page: window.location.href,
                    }),
                  });
                  const data = (await res.json().catch(() => ({}))) as { success?: boolean };
                  if (!res.ok || !data.success) throw new Error(`HTTP ${res.status}`);
                  form.reset();
                  setStatus("sent");
                  setStampText(tr("Sent", "تم الإرسال"));
                  setStamp((n) => n + 1);
                  return;
                } catch {
                  /* 2. Could not send from here: the visitor's own mail app */
                  setStatus("idle");
                }
                setDraft({ subject, body: fullBody });
                setStampText(tr("Ready to send", "جاهزة للإرسال"));
                setStamp((n) => n + 1);
                window.location.assign(`mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(fullBody)}`);
              }}
            >
              <input type="checkbox" name="botcheck" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="name" className={fieldLabel}>
                    <span className="text-primary-ink">01</span> {tr("Name or company", "الاسم أو الشركة")}
                  </label>
                  <div className="group/field relative">
                    <User size={18} className={fieldIcon} aria-hidden="true" />
                    <input id="name" type="text" name="name" required autoComplete="name" className={fieldBox} placeholder={tr("Your name or company", "اسمك أو اسم شركتك")} />
                  </div>
                </div>
                <div>
                  <label htmlFor="email" className={fieldLabel}>
                    <span className="text-primary-ink">02</span> {tr("Email", "البريد الإلكتروني")}
                  </label>
                  <div className="group/field relative">
                    <Mail size={18} className={fieldIcon} aria-hidden="true" />
                    <input id="email" type="email" name="email" required autoComplete="email" className={`${fieldBox} rtl:ps-4 rtl:pe-12 rtl:text-end`} dir={tr(undefined, "ltr")} placeholder="you@example.com" />
                  </div>
                </div>
              </div>

              <fieldset>
                <legend className={fieldLabel}>
                  <span className="text-primary-ink">03</span> {tr("Reason", "السبب")}
                </legend>
                <div className="flex flex-wrap gap-2">
                  {REASONS.map((r, i) => (
                    <label key={r.value} className="cursor-pointer">
                      <input type="radio" name="type" value={r.value} defaultChecked={i === 0} className="peer sr-only" />
                      <span className="inline-flex items-center gap-2 px-3.5 py-2.5 border border-foreground/10 bg-foreground/[0.03] font-mono text-[0.625rem] font-bold uppercase tracking-[0.15em] text-foreground/70 transition-colors duration-300 hover:border-primary/40 peer-checked:border-primary peer-checked:bg-primary/10 peer-checked:text-foreground peer-checked:[&_svg]:text-primary-ink peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary">
                        <r.icon size={14} className="shrink-0" aria-hidden="true" />
                        {tr(r.value, r.ar)}
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <div>
                <label htmlFor="message" className={fieldLabel}>
                  <span className="text-primary-ink">04</span> {tr("Details", "التفاصيل")}
                </label>
                <div className="group/field relative">
                  <MessageSquareText size={18} className={fieldIcon} aria-hidden="true" />
                  <textarea
                    id="message"
                    name="message"
                    required
                    rows={5}
                    className={`${fieldBox} resize-y min-h-32`}
                    placeholder={tr("What do you need? The role or the project, the timeline, any links", "ماذا تحتاج؟ الوظيفة أو المشروع، والموعد، وأي روابط")}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={status === "sending"}
                aria-busy={status === "sending"}
                className="group/send btn-sheen relative overflow-hidden mt-2 w-full py-5 bg-primary text-white font-mono font-black uppercase tracking-[0.3em] text-sm hover:bg-foreground hover:text-background transition duration-300 disabled:opacity-70 disabled:cursor-wait"
              >
                <span className="relative flex items-center justify-center gap-3">
                  {status === "sending" ? tr("SENDING…", "جارٍ الإرسال…") : tr("DISPATCH MESSAGE", "أرسل الرسالة")}
                  {status !== "sending" && (
                    <Send size={16} aria-hidden="true" className="transition-transform duration-300 group-hover/send:translate-x-1 group-hover/send:-translate-y-0.5" />
                  )}
                </span>
              </button>

              {/* Sent: it is in Ahmed's inbox */}
              {status === "sent" && (
                  <div
                    role="status"
                    className="ui-drop-in border-s-2 border-tertiary bg-foreground/[0.03] px-5 py-4"
                  >
                    <p className="flex items-start gap-2 font-mono text-[0.6875rem] leading-relaxed text-foreground/80" suppressHydrationWarning>
                      <Check size={14} className="mt-0.5 shrink-0 text-tertiary" aria-hidden="true" />
                      <span>
                        {tr("Sent — your message is in my inbox.", "تم الإرسال، ورسالتك وصلت إلى بريدي.")}{" "}
                        {onService() ? tr("I'm on national service until late 2027, so my reply may take a while — but it will come.", "أنا في الخدمة الوطنية حتى أواخر 2027، لذلك قد يتأخر ردي، لكنه سيصل.") : tr("I'll get back to you soon.", "سأرد عليك قريبًا.")}
                      </span>
                    </p>
                  </div>
              )}

              {/* The fallback, when the message could not be sent from here:
                  the visitor's mail app was opened. When none is set up
                  nothing visible happens, so the same message is offered two
                  other ways. */}
              {draft && (
                  <div
                    role="status"
                    className="ui-drop-in border-s-2 border-primary bg-foreground/[0.03] px-5 py-4"
                  >
                    <p className="font-mono text-[0.6875rem] leading-relaxed text-foreground/70">
                      {tr("It could not be sent from here, so your e-mail app should now be open with the message ready to send. Nothing opened? Use one of these instead:", "تعذّر الإرسال من هنا، لذلك يُفترض أن تطبيق البريد لديك فُتح والرسالة جاهزة فيه. لم يُفتح شيء؟ استخدم إحدى هاتين الطريقتين:")}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-3">
                      <a
                        href={gmailComposeUrl(draft)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 px-4 py-2.5 bg-primary text-white font-mono text-[0.625rem] font-bold uppercase tracking-[0.15em] hover:bg-foreground hover:text-background transition-colors duration-300"
                      >
                        {tr("Open in Gmail", "افتح في Gmail")} <ArrowUpRight size={12} aria-hidden="true" />
                      </a>
                      <button
                        type="button"
                        onClick={() => void copyDraft(`To: ${EMAIL}\nSubject: ${draft.subject}\n\n${draft.body}`)}
                        className="flex items-center gap-2 px-4 py-2.5 border border-foreground/15 font-mono text-[0.625rem] font-bold uppercase tracking-[0.15em] text-foreground/80 hover:border-primary/40 transition-colors duration-300"
                      >
                        {draftCopy === "done" ? <Check size={12} className="text-tertiary" aria-hidden="true" /> : <Copy size={12} aria-hidden="true" />}
                        {draftCopy === "done" ? tr("Copied", "تم النسخ") : tr("Copy message", "انسخ الرسالة")}
                      </button>
                    </div>
                  </div>
              )}
            </form>
          </FadeIn>
          </div>
          </div>
        </div>

        {/* Donations: full width, under both columns — only drawn when
            data/donations.ts lists a method */}
        <DonationsCard lang={ar ? "ar" : "en"} />
      </div>
    </section>
  );
}
