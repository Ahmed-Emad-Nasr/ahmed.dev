/*
 * ═══ data/donations.ts — the DONATIONS card under the contact form ═══
 *
 * Shown by components/layout/DonationsCard.tsx, right below the contact form
 * (#contact). Nothing is made up here: the card appears ONLY when at least one
 * method below has a `value` or an `href`. With an empty list it is not drawn.
 *
 * HOW TO ADD A WAY TO DONATE — add an entry to DONATION_METHODS:
 *   id     → any unique word (used as the React key)
 *   label  → the name shown on the row ("Instapay", "PayPal" …)
 *   icon   → "coffee" | "wallet" | "phone" | "card" | "bank" | "heart" | "zap"
 *   value  → the text people copy (a handle, a number, an IBAN). Gets a Copy button.
 *   href   → a link to open (PayPal.me, Buy Me a Coffee …). Gets an Open button.
 *   note   → optional small line under the value ("Egypt only", "any amount")
 * Use `value`, `href`, or both.
 *
 * Example (replace with your real details):
 *   { id: "instapay", label: "Instapay", icon: "phone", value: "yourname@instapay" },
 *   { id: "paypal", label: "PayPal", icon: "wallet", href: "https://paypal.me/yourname" },
 */

export type DonationIcon = "coffee" | "wallet" | "phone" | "card" | "bank" | "heart" | "zap";

export type DonationMethod = {
  id: string;
  label: string;
  icon: DonationIcon;
  value?: string;
  href?: string;
  note?: string;
};

/* The words on the card */
export const DONATIONS_COPY = {
  eyebrow: "Support the work",
  title: "Donations",
  text: "If my work helped you and you would like to support it, you can do it here. It is entirely optional.",
  thanks: "Thank you. A kind message means just as much.",
};

export const DONATION_METHODS: DonationMethod[] = [
  {
    id: "instapay",
    label: "InstaPay",
    icon: "zap",
    value: "ahmedemadmousanasr@instapay",
    href: "https://ipn.eg/S/ahmedemadmousanasr/instapay/2oYw1R",
  },
  {
    id: "vodafone-cash",
    label: "Vodafone Cash",
    icon: "phone",
    value: "01013972690",
  },
  {
    id: "paypal",
    label: "PayPal",
    icon: "wallet",
    value: "EngAhmedNasr",
    href: "https://paypal.me/EngAhmedNasr",
  },
  {
    id: "kofi",
    label: "Ko-fi",
    icon: "coffee",
    value: "ko-fi.com/ahmedemadnasr",
    href: "https://ko-fi.com/ahmedemadnasr",
  },
];
