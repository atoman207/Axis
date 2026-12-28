import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";

function ArrowIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M4 12h15M13 6l6 6-6 6" />
    </svg>
  );
}

/** Two arrows in single file: on hover the first leaves to the right as the second arrives. */
function ArrowSwap() {
  return (
    <>
      <span className="arrow-swap"><ArrowIcon /></span>
      <span className="arrow-swap"><ArrowIcon /></span>
    </>
  );
}

/** Round arrow for cards and rows; reacts to the hover of the nearest `group`. */
export function DiscArrow({ className = "" }: { className?: string }) {
  return (
    <span aria-hidden className={`disc-arrow ${className}`}>
      <ArrowSwap />
    </span>
  );
}

type CommonProps = {
  children: ReactNode;
  /** Layout only (width, margins); the look comes from `tone` and `size`. */
  className?: string;
  tone?: "default" | "primary" | "onDark";
  size?: "md" | "sm";
  hideArrow?: boolean;
};

type LinkProps = CommonProps & {
  href: string;
  external?: boolean;
  onClick?: () => void;
};

type NativeButtonProps = CommonProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className" | "children">;

function Label({ children, hideArrow }: { children: ReactNode; hideArrow?: boolean }) {
  return (
    <>
      <span>{children}</span>
      {!hideArrow && (
        <span aria-hidden className="btn-arrow">
          <ArrowSwap />
        </span>
      )}
    </>
  );
}

/** Pill button used across the site: on hover the arrow's disc floods the whole pill. */
export default function SiteButton(props: LinkProps | NativeButtonProps) {
  const { children, className = "", tone = "default", size = "md", hideArrow = false, ...rest } = props;
  const look = {
    className: `btn ${className}`.trim(),
    "data-tone": tone,
    "data-size": size,
    "data-plain": hideArrow ? "" : undefined,
  };
  const label = <Label hideArrow={hideArrow}>{children}</Label>;

  if ("href" in rest && typeof rest.href === "string") {
    const { href, external, onClick } = rest;
    return external ? (
      <a href={href} target="_blank" rel="noopener noreferrer" onClick={onClick} {...look}>
        {label}
      </a>
    ) : (
      <Link href={href} onClick={onClick} {...look}>
        {label}
      </Link>
    );
  }

  const { type = "button", ...button } = rest as ButtonHTMLAttributes<HTMLButtonElement>;
  return (
    <button type={type} {...button} {...look}>
      {label}
    </button>
  );
}
