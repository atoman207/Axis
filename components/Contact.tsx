"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useI18n } from "@/components/PreferencesProvider";
import Reveal from "@/components/Reveal";
import SectionHeading from "@/components/SectionHeading";
import SiteButton from "@/components/SiteButton";
import { COMPANY } from "@/lib/company";
import { EASE_OUT } from "@/lib/motion";

type FormData = {
  company: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  website: string;
  formStartedAt: number;
};

const FIELD =
  "w-full rounded-card border-2 border-transparent bg-field px-5 py-4 text-base text-sumi transition-colors duration-300 placeholder:text-faint hover:border-line focus:border-shu-600 focus:bg-surface focus:outline-none space:focus:border-shu-400";

/** Label with the 必須 / 任意 tag Japanese forms use. */
function FieldLabel({ id, label, required, tags }: { id: string; label: string; required: boolean; tags: { required: string; optional: string } }) {
  return (
    <label htmlFor={id} className="mb-2.5 flex items-center gap-2.5 text-[0.9375rem] font-bold text-sumi">
      {label}
      <span
        className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
          required ? "bg-shu-600 text-white" : "bg-sunken text-muted"
        }`}
      >
        {required ? tags.required : tags.optional}
      </span>
    </label>
  );
}

export default function Contact() {
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState("");
  // set when mail isn't configured on the server, so the error can point to Lancers instead
  const [mailUnavailable, setMailUnavailable] = useState(false);
  const [formStartedAt, setFormStartedAt] = useState(0);
  const { lang, t } = useI18n();
  const c = t.contact;

  const { register, handleSubmit, formState: { errors, isSubmitting }, reset } = useForm<FormData>();

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      setFormStartedAt(Date.now());
    });
    return () => window.cancelAnimationFrame(frame);
  }, [submitted]);

  const onSubmit = async (data: FormData) => {
    setSubmitError("");
    setMailUnavailable(false);

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...data,
          formStartedAt,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        if (result.code === "mail_not_configured") {
          setMailUnavailable(true);
          setSubmitError(c.mailUnavailable);
          return;
        }
        // the API only words its errors in Japanese, so other languages get the general message
        setSubmitError((lang === "ja" && result.error) || c.sendFailed);
        return;
      }

      setSubmitted(true);
      reset();
    } catch {
      setSubmitError(c.sendFailed);
    }
  };

  return (
    <section id="contact" className="section-padding relative scroll-mt-20">
      <div className="wrap grid gap-14 lg:grid-cols-12 lg:gap-10">
        {/* Where to reach us */}
        <aside className="lg:col-span-5">
          <div className="lg:sticky lg:top-28">
            <SectionHeading size="statement" eyebrow="Contact" title={c.info.title} />
            <Reveal delay={0.15}>
              <p className="mt-6 max-w-md text-[0.9375rem] leading-[1.95] text-ink-soft">{c.lead}</p>

              <dl className="mt-10 max-w-md space-y-7 text-[0.9375rem]">
                <div>
                  <dt className="mb-2 font-bold text-sumi">{c.info.addressLabel}</dt>
                  <dd className="leading-[1.9] text-ink-soft">
                    {COMPANY.name}
                    <br />
                    {t.access.address}
                  </dd>
                </div>
                <div>
                  <dt className="mb-2 font-bold text-sumi">{c.info.lancersLabel}</dt>
                  <dd className="leading-[1.9] text-ink-soft">
                    {c.info.lancersBody}
                    <br />
                    <a
                      href={COMPANY.lancersUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 inline-flex items-center gap-1 font-bold text-accent underline underline-offset-4 hover:text-accent-strong"
                    >
                      {c.info.lancersLink}
                      <span aria-hidden>↗</span>
                    </a>
                  </dd>
                </div>
              </dl>

              <p className="mt-9 max-w-md text-sm leading-[1.95] text-muted">{c.info.note}</p>
            </Reveal>
          </div>
        </aside>

        {/* Form */}
        <Reveal delay={0.1} y={80} className="rounded-panel bg-surface p-6 sm:p-8 md:p-12 lg:col-span-7">
          {submitted ? (
            <div className="py-12 text-center">
              {/* a vermilion seal stamps the finished form */}
              <motion.div
                initial={{ scale: 2.4, opacity: 0, rotate: -14 }}
                animate={{ scale: 1, opacity: 1, rotate: 0 }}
                transition={{ duration: 0.55, ease: EASE_OUT }}
                className="mx-auto mb-7 flex h-20 w-20 items-center justify-center rounded-full bg-vermilion text-white"
              >
                <svg viewBox="0 0 24 24" className="h-9 w-9" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d="m5 12.5 4.5 4.5L19 7.5" />
                </svg>
              </motion.div>
              <h3 className="mb-3 text-2xl font-bold text-sumi">{c.sentTitle}</h3>
              <p className="text-[0.9375rem] leading-[1.9] text-ink-soft">{c.sentBody[0]}<br />{c.sentBody[1]}</p>
              <button
                type="button"
                onClick={() => { setSubmitted(false); setSubmitError(""); }}
                className="mt-8 cursor-pointer text-[0.9375rem] font-bold text-accent underline underline-offset-4 transition-colors hover:text-accent-strong"
              >
                {c.sendAnother}
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-7">
              <input
                {...register("website")}
                type="text"
                tabIndex={-1}
                autoComplete="off"
                className="hidden"
                aria-hidden="true"
              />

              {[
                { id: "company", ...c.fields.company, required: false, type: "text"  },
                { id: "name",    ...c.fields.name,    required: true,  type: "text"  },
                { id: "email",   ...c.fields.email,   required: true,  type: "email" },
                { id: "phone",   ...c.fields.phone,   required: false, type: "text"  },
              ].map((field) => (
                <div key={field.id}>
                  <FieldLabel id={`contact-${field.id}`} label={field.label} required={field.required} tags={c.fieldTags} />
                  <input
                    {...register(field.id as keyof FormData, {
                      required: field.required ? c.required(field.label) : false,
                      ...(field.type === "email" && { pattern: { value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i, message: c.invalidEmail } }),
                    })}
                    id={`contact-${field.id}`}
                    type={field.type}
                    placeholder={field.placeholder}
                    className={FIELD}
                  />
                  {errors[field.id as keyof FormData] && (
                    <p className="mt-2 text-sm text-red-700 space:text-red-300">{errors[field.id as keyof FormData]?.message}</p>
                  )}
                </div>
              ))}

              <div>
                <FieldLabel id="contact-message" label={c.fields.message.label} required tags={c.fieldTags} />
                <textarea
                  {...register("message", {
                    required: c.required(c.fields.message.label),
                    minLength: {
                      value: 10,
                      message: c.messageTooShort,
                    },
                  })}
                  id="contact-message"
                  rows={6}
                  placeholder={c.fields.message.placeholder}
                  className={`${FIELD} resize-none leading-[1.8]`}
                />
                {errors.message && <p className="mt-2 text-sm text-red-700 space:text-red-300">{errors.message.message}</p>}
              </div>

              {submitError && (
                <div role="alert" className="rounded-card bg-red-50 px-5 py-4 text-sm leading-relaxed text-red-800 space:bg-red-400/15 space:text-red-200">
                  <p>{submitError}</p>
                  {mailUnavailable && (
                    <a
                      href={COMPANY.lancersUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 inline-flex items-center gap-1 font-bold underline underline-offset-4"
                    >
                      {c.info.lancersLink}
                      <span aria-hidden>↗</span>
                    </a>
                  )}
                </div>
              )}

              <SiteButton type="submit" tone="primary" disabled={isSubmitting} hideArrow={isSubmitting} className="w-full [--btn-h:4.25rem]">
                {isSubmitting ? (
                  <span className="inline-flex items-center justify-center gap-2.5">
                    <span aria-hidden className="sun animate-ping" />
                    {c.sending}
                  </span>
                ) : (
                  c.submit
                )}
              </SiteButton>

              <p className="text-[0.8125rem] leading-relaxed text-muted">
                {c.privacyLead}
                <Link href="/privacy" className="text-accent underline underline-offset-2 hover:text-accent-strong">
                  {c.privacyLink}
                </Link>
                {c.privacyTail}
              </p>
            </form>
          )}
        </Reveal>
      </div>
    </section>
  );
}
