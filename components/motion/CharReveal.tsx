"use client";

import { useInView } from "framer-motion";
import { useMemo, useRef, type CSSProperties } from "react";

/** One line of text, or several differently styled runs that share the line. */
export type CharLine = string | { text: string; className?: string }[];

type Props = {
  lines: CharLine[];
  /** Seconds before the first character moves. */
  delay?: number;
  /** Seconds between characters. */
  step?: number;
  /** "mount" plays at once (pure CSS, before hydration); "inView" waits until the text scrolls in. */
  trigger?: "mount" | "inView";
  className?: string;
  lineClassName?: string;
};

// Kanji/katakana stay with the hiragana that follow them, an honorific お/ご stays with the
// word it opens, and closing punctuation never starts a line. Rule-based (not Intl.Segmenter)
// so server and browser always agree.
const WORD = "[\\u3400-\\u9fff々〆ヶ\\u30a0-\\u30ff]";
const KANA = `(?:(?![おご][\\u3400-\\u9fff])[\\u3040-\\u309f])`;
const PHRASE = new RegExp(
  `\\s+|[「『（(]*(?:[A-Za-z0-9.,'’&/%+\\-–—“”"!?:;]+${KANA}*|[おご]?${WORD}+${KANA}*|${KANA}+)[、。，．！？」』）)・]*|.`,
  "gu"
);

function splitPhrases(text: string) {
  return text.match(PHRASE) ?? [text];
}

/**
 * Headline whose characters rise one after another out of a hidden edge.
 * The full sentence is kept for screen readers; the split copy is decorative.
 */
export default function CharReveal({
  lines,
  delay = 0,
  step = 0.024,
  trigger = "inView",
  className = "",
  lineClassName = "",
}: Props) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });

  const { rows, plain } = useMemo(() => {
    let index = 0;
    const rows = lines.map((line) =>
      (typeof line === "string" ? [{ text: line, className: "" }] : line).map((run) => ({
        className: run.className ?? "",
        phrases: splitPhrases(run.text).map((phrase) =>
          /^\s+$/.test(phrase) ? null : Array.from(phrase, (char) => ({ char, i: index++ }))
        ),
      }))
    );
    const plain = lines.map((line) => (typeof line === "string" ? line : line.map((run) => run.text).join("")));
    return { rows, plain };
  }, [lines]);

  return (
    <span
      ref={ref}
      className={`chars ${className}`}
      data-trigger={trigger}
      data-in={trigger === "inView" && inView ? "" : undefined}
      style={{ "--char-delay": `${delay}s`, "--char-step": `${step}s` } as CSSProperties}
    >
      <span className="sr-only">{plain.join(" ")}</span>
      {rows.map((runs, r) => (
        <span key={`${r}-${plain[r]}`} aria-hidden className={`block ${lineClassName}`}>
          {runs.map((run, n) => (
            <span key={n} className={run.className}>
              {run.phrases.map((phrase, p) =>
                phrase === null ? (
                  " "
                ) : (
                  <span key={p} className="chars-phrase">
                    {phrase.map(({ char, i }) => (
                      <span key={i} className="chars-char" style={{ "--i": i } as CSSProperties}>
                        {char}
                      </span>
                    ))}
                  </span>
                )
              )}
            </span>
          ))}
        </span>
      ))}
    </span>
  );
}
