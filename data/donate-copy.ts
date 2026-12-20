/*
 * ═══ data/donate-copy.ts — the words of the Arabic donate page (/ar/donate) ═══
 *
 * The English words are in app/donate/page.tsx; the donation methods
 * themselves (names, numbers, links) are in data/donations.ts, shared by both.
 */

export const DONATE_AR = {
  title: "ادعم الشغل — اشتري لي قهوة | أحمد عماد نصر",
  description:
    "ادعم الحالات والمعامل والمحتوى التعليمي المفتوح في الأمن السيبراني من أحمد عماد نصر: إنستا باي، فودافون كاش، باي بال وKo-fi. الموضوع اختياري تمامًا.",
  breadcrumb: "التبرع",
  home: "أحمد عماد نصر",
  eyebrow: "ادعم الشغل // التبرع",
  titleA: "اشتري لي",
  titleB: "قهوة",
  intro: "الحالات والمعامل والمحتوى التعليمي في الموقع ده مجانية للقراءة. لو استفدت منها وحابب تدعم الشغل، تقدر من تحت. الموضوع اختياري تمامًا.",
  freeHeading: "مش حابب تتبرع؟ دي كمان بتفرق",
  readEnglish: "Read this page in English",
  copyLink: { copy: "انسخ لينك الصفحة", done: "تم النسخ", failed: "تعذّر النسخ" },
  ways: {
    star: { title: "حط نجمة على المشاريع", text: "نجمة على GitHub بتساعد غيرك يلاقي الشغل.", cta: "افتح GitHub ↗" },
    share: { title: "شاركه", text: "ابعت الموقع لزميل أو طالب هيستفيد منه.", cta: "شاركه على LinkedIn ↗" },
    whatsapp: "شاركه على واتساب ↗",
    shareText: "أحمد عماد نصر: حالات ومعامل وتدريس في الأمن السيبراني.",
    youtube: { title: "اشترك في اليوتيوب", text: "الشروحات هناك. الاشتراك واللايك بيوصّلوها لناس أكتر.", cta: "افتح القناة ↗" },
    note: { title: "ابعتلي رسالة", text: "رسالة طيبة بتفرق معايا زي التبرع بالظبط.", cta: "افتح فورم التواصل ←" },
    mistake: { title: "بلّغ عن غلطة", text: "غلطة مطبعية أو لينك مكسور أو معلومة غلط في حالة؟ قولي وأصلحها.", cta: "قولي إيه الغلط ←" },
    topic: { title: "اقترح موضوع", text: "أنهي تحقيق أو لاب أو شرح هيفيدك بعد كده؟ اطلبه.", cta: "اقترحه ←" },
    student: { title: "قول لطالب", text: "تعرف حد لسه بيبدأ في SOC أو GRC؟ وجّهه لصفحة الكورس.", cta: "افتح صفحة التدريس ←" },
    dua: { title: "دعوة قصيرة", text: "دعوة ليا ولكل من اشتغل على ده بتفرق معايا جدًا.", cta: "افتح صدقة جارية ←" },
  },
} as const;
