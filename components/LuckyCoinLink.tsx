"use client";

import Image from "next/image";
import { useI18n } from "@/components/PreferencesProvider";
import { LUCKY_COIN_URL } from "@/lib/company";

/** The gold coin of our Lucky Coin site. Turns over once when pointed at. */
export default function LuckyCoinLink({ className = "" }: { className?: string }) {
  const { t } = useI18n();

  return (
    <a
      href={LUCKY_COIN_URL}
      target="_blank"
      rel="noopener noreferrer"
      title={t.header.luckyCoin}
      aria-label={t.header.luckyCoinLabel}
      className={`group flex h-11 w-11 shrink-0 items-center justify-center rounded-full [perspective:300px] ${className}`}
    >
      <Image
        src="/icons/lucky-coin.webp"
        alt=""
        width={36}
        height={36}
        unoptimized
        className="h-9 w-9 transition-transform duration-[1.1s] ease-out-expo motion-safe:group-hover:[transform:rotateY(360deg)] motion-safe:group-focus-visible:[transform:rotateY(360deg)]"
      />
    </a>
  );
}
