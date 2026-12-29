"use client";

import Link from "next/link";
import CharReveal from "@/components/motion/CharReveal";
import { useI18n } from "@/components/PreferencesProvider";
import SiteButton from "@/components/SiteButton";
import SiteLogo from "@/components/SiteLogo";
import { COMPANY, GOOGLE_MAP_URL } from "@/lib/company";
import { NAV_ITEMS } from "@/lib/navigation";

const contactChannels = [
  // Lancers' own 認定ランサー rank badge, as shown on the profile — the channel for all inquiries and contracts
  { name: "Lancers", verified: true, href: COMPANY.lancersUrl, icon: "/icons/lancers-badge-authorized.svg", iconClass: "h-7 w-7 object-contain" },
  { name: "Chatwork", href: "https://www.chatwork.com/masa2694", icon: "/icons/chatwork.svg", iconClass: "h-6 w-6 object-contain" },
  { name: "note", href: "https://note.com/koholab", icon: "/icons/note.svg", iconClass: "h-5 w-5 object-contain" },
  { name: "LINE", href: "https://line.me/ti/p/XSUZTyrXGh", icon: "/icons/line.svg", iconClass: "h-5 w-5 object-contain" },
  { name: "YOUTRUST", href: "https://youtrust.jp/users/4c12c75a8320d69bbca6ef854e6cf876", icon: "/icons/youtrust.png", iconClass: "h-6 w-6 object-contain" },
] as const;

function ExternalIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M7 17 17 7M9 7h8v8" />
    </svg>
  );
}

function NavRoll({ children }: { children: string }) {
  return (
    <span className="nav-roll">
      <span>{children}</span>
      <span aria-hidden className="text-accent">{children}</span>
    </span>
  );
}

export default function Footer() {
  const { lang, t } = useI18n();
  const showJa = lang === "ja";
  const address = showJa ? COMPANY.address : COMPANY.addressEn;

  return (
    <footer data-theme="space" className="overflow-hidden rounded-t-panel bg-footer text-foreground">
      <div className="wrap pt-16 pb-6 md:pt-24">
        <div className="grid gap-12 md:grid-cols-12 md:gap-8">
          {/* Brand */}
          <div className="md:col-span-5">
            <Link href="/" aria-label={t.header.home} className="mb-8 flex w-fit items-center">
              <SiteLogo tagline />
            </Link>
            <p className="text-[0.9375rem] leading-[1.9] text-ink-soft">
              {t.footer.tagline[0]}<br />{t.footer.tagline[1]}
            </p>
            <address className="mt-5 text-sm leading-relaxed text-muted not-italic">{address}</address>
            <a
              href={GOOGLE_MAP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex items-center gap-1 text-sm text-muted underline decoration-line-strong underline-offset-4 transition-colors hover:text-sumi"
            >
              {t.access.openMap}
              <ExternalIcon />
            </a>
          </div>

          {/* Sitemap */}
          <nav className="md:col-span-3" aria-label={t.footer.sitemap}>
            <p className="mb-5 text-sm text-faint">{t.footer.sitemap}</p>
            <ul className="grid grid-cols-2 gap-x-6 gap-y-3 md:grid-cols-1">
              <li>
                <Link href="/" className="inline-block text-base font-medium text-sumi">
                  <NavRoll>{t.nav.home}</NavRoll>
                </Link>
              </li>
              {NAV_ITEMS.map((link) => (
                <li key={link.key}>
                  <Link href={link.href} className="inline-block text-base font-medium text-sumi">
                    <NavRoll>{showJa ? t.nav[link.key] : link.label.charAt(0) + link.label.slice(1).toLowerCase()}</NavRoll>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Contact */}
          <div className="md:col-span-4">
            <p className="mb-5 text-sm text-faint">{t.footer.contact}</p>

            <SiteButton href="/contact" tone="onDark">
              {t.footer.contactButton}
            </SiteButton>

            <a
              href={COMPANY.lancersUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t.footer.lancers}
              title={t.footer.lancers}
              className="group mt-7 flex w-fit flex-wrap items-center gap-x-3 gap-y-2"
            >
              <span className="inline-flex items-center gap-1.5 text-sm text-sumi underline decoration-line-strong underline-offset-4 transition-colors group-hover:decoration-sumi">
                {t.footer.lancers}
                <ExternalIcon />
              </span>
              {/* the account is a verified (identity-checked) freelancer on Lancers */}
              <span className="inline-flex items-center gap-1 rounded-full bg-sunken px-2.5 py-1 text-xs font-medium text-ink-soft">
                <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 text-accent" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d="M12 3 4.5 6v5.5c0 4.6 3.2 8.4 7.5 9.5 4.3-1.1 7.5-4.9 7.5-9.5V6L12 3Z" />
                  <path d="m8.8 12.2 2.2 2.2 4.2-4.4" />
                </svg>
                {t.footer.lancersVerified}
              </span>
            </a>

            <p className="mt-3 max-w-sm text-[0.8125rem] leading-relaxed text-muted">{t.footer.lancersNote}</p>

            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              {contactChannels.map((channel) => {
                const label = "verified" in channel ? t.footer.lancersBadge : channel.name;
                return (
                  <a
                    key={channel.name}
                    href={channel.href}
                    aria-label={label}
                    title={label}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex h-11 w-11 items-center justify-center rounded-full bg-white transition-transform duration-500 ease-out-expo hover:-translate-y-1.5"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={channel.icon} alt="" className={channel.iconClass} draggable={false} />
                  </a>
                );
              })}
            </div>
          </div>
        </div>

        {/* the name, as wide as the page */}
        <p aria-hidden className="mt-16 -ml-[0.05em] text-[46vw] leading-[0.8] font-semibold tracking-[-0.06em] text-sumi select-none md:mt-24 min-[92rem]:text-[42.5rem]">
          <CharReveal lines={[COMPANY.brand]} step={0.09} />
        </p>

        {/* inset so the floating chat / back-to-top buttons never cover the small print */}
        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-line px-16 pt-6 pb-2 text-[0.8125rem] text-muted sm:flex-row md:px-20">
          <p>© {new Date().getFullYear()} {COMPANY.name}</p>
          <Link href="/privacy" className="transition-colors hover:text-sumi">
            {t.footer.privacy}
          </Link>
        </div>
      </div>
    </footer>
  );
}
