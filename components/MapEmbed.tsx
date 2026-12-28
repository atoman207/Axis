"use client";

import { useI18n } from "@/components/PreferencesProvider";
import { googleMapEmbedUrl } from "@/lib/company";

/** Google Map of the office. Sized by the caller through `className`. */
export default function MapEmbed({ className = "" }: { className?: string }) {
  const { lang, t } = useI18n();

  return (
    <div className={`overflow-hidden rounded-panel bg-sunken ${className}`}>
      <iframe
        src={googleMapEmbedUrl(lang)}
        title={t.access.mapTitle}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        allowFullScreen
        // drained of colour to sit with the page, and brought back on hover; inverted on dark ground
        className="block h-full w-full border-0 [filter:grayscale(1)_contrast(0.92)] transition-[filter] duration-700 hover:[filter:none] space:[filter:grayscale(1)_invert(0.9)_contrast(0.85)] space:hover:[filter:invert(0.9)_hue-rotate(180deg)]"
      />
    </div>
  );
}
