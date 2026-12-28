"use client";

import { AnimatePresence, motion, useInView } from "framer-motion";
import Image from "next/image";
import { useRef, useState } from "react";
import { useI18n } from "@/components/PreferencesProvider";
import SectionHeading from "@/components/SectionHeading";
import SiteButton from "@/components/SiteButton";

type Review = {
  id: string;
  name: string;
  role: string;
  company: string;
  rating: number;
  body: string;
  avatar: string;
};

/**
 * Japanese professional headshot avatars (local assets).
 * Names and review text live in the dictionary, in the same order.
 */
const reviewMeta = [
  { id: "1",  rating: 5, avatar: "/reviews/avatar-01.jpg" },
  { id: "2",  rating: 5, avatar: "/reviews/avatar-02.jpg" },
  { id: "3",  rating: 5, avatar: "/reviews/avatar-03.jpg" },
  { id: "4",  rating: 5, avatar: "/reviews/avatar-04.jpg" },
  { id: "5",  rating: 4, avatar: "/reviews/avatar-05.jpg" },
  { id: "6",  rating: 5, avatar: "/reviews/avatar-06.jpg" },
  { id: "7",  rating: 5, avatar: "/reviews/avatar-07.jpg" },
  { id: "8",  rating: 5, avatar: "/reviews/avatar-08.jpg" },
  { id: "9",  rating: 4, avatar: "/reviews/avatar-09.jpg" },
  { id: "10", rating: 5, avatar: "/reviews/avatar-10.jpg" },
];

const PAGE_SIZE = 3;

function Stars({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5" aria-label={`${rating} out of 5`}>
      {Array.from({ length: 5 }, (_, i) => (
        <svg
          key={i}
          viewBox="0 0 20 20"
          className={`h-3.5 w-3.5 ${i < rating ? "text-vermilion" : "text-ghost"}`}
          fill="currentColor"
          aria-hidden
        >
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81H7.03a1 1 0 00.95-.69l1.07-3.292z" />
        </svg>
      ))}
    </div>
  );
}

function ReviewCard({ review, index, avatarAlt }: { review: Review; index: number; avatarAlt: string }) {
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.35, delay: (index % PAGE_SIZE) * 0.05 }}
      className="rounded-panel bg-surface p-7"
    >
      <div className="mb-4 flex items-center gap-3">
        <div className="relative h-12 w-12 overflow-hidden rounded-full bg-sunken">
          <Image
            src={review.avatar}
            alt={avatarAlt}
            fill
            className="object-cover"
            sizes="48px"
          />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate font-bold text-sumi">{review.name}</p>
          <p className="truncate text-xs text-faint">
            {review.role} / {review.company}
          </p>
        </div>
        <Stars rating={review.rating} />
      </div>
      <p className="text-[0.9375rem] leading-[1.9] text-ink-soft">{review.body}</p>
    </motion.article>
  );
}

export default function Reviews() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const { t } = useI18n();

  const reviews: Review[] = reviewMeta.map((meta, i) => ({ ...meta, ...t.reviews.items[i] }));
  const visibleReviews = reviews.slice(0, visibleCount);
  const hasMore = visibleCount < reviews.length;
  const canCollapse = visibleCount > PAGE_SIZE;

  return (
    <section id="reviews" className="section-padding relative">
      <div ref={ref} className="wrap">
        <SectionHeading eyebrow="Reviews" title={t.reviews.title} lead={t.reviews.lead} className="mb-14 md:mb-20" />

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <AnimatePresence initial={false} mode="popLayout">
            {visibleReviews.map((review, index) => (
              <ReviewCard
                key={review.id}
                review={review}
                index={index}
                avatarAlt={t.reviews.avatarAlt(review.name)}
              />
            ))}
          </AnimatePresence>
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={inView ? { opacity: 1 } : {}}
          transition={{ delay: 0.35 }}
          className="mt-8 flex flex-col items-center gap-3"
        >
          <p className="text-xs text-faint">
            {t.reviews.showing(visibleCount, reviews.length)}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            {hasMore && (
              <SiteButton
                type="button"
                onClick={() => setVisibleCount((count) => Math.min(count + PAGE_SIZE, reviews.length))}
               
              >
                See More
              </SiteButton>
            )}
            {canCollapse && (
              <SiteButton type="button" onClick={() => setVisibleCount(PAGE_SIZE)}>
                See Less
              </SiteButton>
            )}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
