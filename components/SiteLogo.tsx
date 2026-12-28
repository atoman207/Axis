import Image from "next/image";
import { COMPANY } from "@/lib/company";

type Props = {
  /** Adds the English descriptor under the name. */
  tagline?: boolean;
  eager?: boolean;
  /** Extra classes for the company name, e.g. to shrink it where space is short. */
  nameClassName?: string;
};

/** Logo mark with the company name set beside it. */
export default function SiteLogo({ tagline = false, eager = false, nameClassName = "" }: Props) {
  return (
    <span className="flex items-center gap-2.5">
      {/* the mark is drawn on its own dark ground, so it sits in a disc of the same colour */}
      <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#00040e] md:h-11 md:w-11">
        <Image
          src={COMPANY.logo}
          alt={COMPANY.brand}
          width={48}
          height={48}
          className="h-[82%] w-[82%] object-contain"
          loading={eager ? "eager" : "lazy"}
        />
      </span>
      <span className="flex flex-col leading-none">
        <span className={`text-[0.9375rem] font-bold whitespace-nowrap text-sumi md:text-base ${nameClassName}`}>{COMPANY.name}</span>
        {tagline && <span className="mt-1.5 text-xs text-muted">Full-stack AI engineering</span>}
      </span>
    </span>
  );
}
