"use client";

import { useEffect, useRef, useState } from "react";
import { getSiteName } from "@/lib/portfolio/utils";
import {
  isScreenshotUrl,
  MIN_PREVIEW_HEIGHT,
  MIN_PREVIEW_WIDTH,
} from "@/lib/site-hero";

type Props = {
  url: string;
  categoryLabel: string;
  imageUrl?: string | null;
};

type HeroResponse = {
  candidates: string[];
};

function isMostlyBlankImage(img: HTMLImageElement) {
  try {
    const canvas = document.createElement("canvas");
    const width = Math.min(img.naturalWidth, 120);
    const height = Math.min(img.naturalHeight, 120);

    if (width === 0 || height === 0) return true;

    canvas.width = width;
    canvas.height = height;

    const context = canvas.getContext("2d");
    if (!context) return false;

    context.drawImage(img, 0, 0, width, height);
    const pixels = context.getImageData(0, 0, width, height).data;

    let lightPixels = 0;
    let darkPixels = 0;
    const total = width * height;

    for (let index = 0; index < pixels.length; index += 4) {
      const brightness = (pixels[index] + pixels[index + 1] + pixels[index + 2]) / 3;
      if (brightness > 235) lightPixels += 1;
      if (brightness < 60) darkPixels += 1;
    }

    const lightRatio = lightPixels / total;
    const darkRatio = darkPixels / total;

    return lightRatio > 0.88 || (lightRatio > 0.75 && darkRatio > 0.04);
  } catch {
    // Cross-origin screenshots cannot be analyzed safely.
    return false;
  }
}

export default function SitePreviewImage({ url, categoryLabel, imageUrl }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const requestKey = `${url}::${imageUrl ?? ""}`;
  const [activeKey, setActiveKey] = useState(requestKey);
  const [candidates, setCandidates] = useState<string[]>(() => (imageUrl ? [imageUrl] : []));
  const [candidateIndex, setCandidateIndex] = useState(0);
  const [hasError, setHasError] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const retryCountRef = useRef(0);
  const imageRef = useRef<HTMLImageElement>(null);
  const siteName = getSiteName(url);
  const imageSrc = candidates[candidateIndex] ?? "";

  // Reset when the site or its screenshot changes, without a setState-in-effect cascade.
  if (activeKey !== requestKey) {
    setActiveKey(requestKey);
    setCandidates(imageUrl ? [imageUrl] : []);
    setCandidateIndex(0);
    setHasError(false);
    setIsLoading(true);
  }

  useEffect(() => {
    retryCountRef.current = 0;
    if (imageUrl) return;

    const element = containerRef.current;
    if (!element) return;

    let isCancelled = false;

    const loadHeroImage = async () => {
      try {
        const response = await fetch(`/api/site?kind=hero&url=${encodeURIComponent(url)}`);
        if (!response.ok || isCancelled) return;

        const data = (await response.json()) as HeroResponse;
        if (isCancelled || data.candidates.length === 0) return;

        setCandidates(data.candidates);
        setCandidateIndex(0);
      } catch {
        if (!isCancelled) {
          setHasError(true);
          setIsLoading(false);
        }
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          void loadHeroImage();
          observer.disconnect();
        }
      },
      { rootMargin: "240px" }
    );

    observer.observe(element);

    return () => {
      isCancelled = true;
      observer.disconnect();
    };
  }, [url, imageUrl]);

  // An image served from cache can finish before React attaches onLoad: show it straight away.
  useEffect(() => {
    const image = imageRef.current;
    if (!imageUrl || !image?.complete || image.naturalWidth === 0) return;
    const frame = requestAnimationFrame(() => setIsLoading(false));
    return () => cancelAnimationFrame(frame);
  }, [imageUrl]);

  const tryNextCandidate = () => {
    const nextIndex = candidateIndex + 1;

    if (nextIndex < candidates.length) {
      setCandidateIndex(nextIndex);
      setIsLoading(true);
      return true;
    }

    setHasError(true);
    setIsLoading(false);
    return false;
  };

  const handleError = () => {
    tryNextCandidate();
  };

  const handleLoad = (event: React.SyntheticEvent<HTMLImageElement>) => {
    const img = event.currentTarget;
    const screenshot = isScreenshotUrl(imageSrc);

    if (
      !imageUrl &&
      !screenshot &&
      (img.naturalWidth < MIN_PREVIEW_WIDTH || img.naturalHeight < MIN_PREVIEW_HEIGHT)
    ) {
      tryNextCandidate();
      return;
    }

    if (screenshot && isMostlyBlankImage(img)) {
      tryNextCandidate();
      return;
    }

    if (screenshot && img.naturalWidth < 400 && retryCountRef.current < 2) {
      retryCountRef.current += 1;
      setIsLoading(true);
      window.setTimeout(() => {
        img.src = `${imageSrc}${imageSrc.includes("?") ? "&" : "?"}retry=${retryCountRef.current}`;
      }, 2500);
      return;
    }

    setIsLoading(false);
  };

  return (
    <div ref={containerRef} className="relative aspect-[4/3] overflow-hidden rounded-card bg-sunken">
      {!hasError && imageSrc ? (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            ref={imageRef}
            key={`${url}-${candidateIndex}-${imageSrc}`}
            src={imageSrc}
            alt={`${siteName} site preview`}
            loading="lazy"
            crossOrigin={imageSrc.startsWith("/api/site?") ? "anonymous" : undefined}
            onLoad={handleLoad}
            onError={handleError}
            className={`h-full w-full object-cover object-top transition-[scale,opacity] duration-[1.2s] ease-out-expo group-hover:scale-110 ${
              isLoading ? "opacity-0" : "opacity-100"
            }`}
          />
          {isLoading && <div className="absolute inset-0 animate-pulse bg-line" />}
        </>
      ) : isLoading && !hasError ? (
        <div className="h-full w-full animate-pulse bg-line" />
      ) : (
        <div className="flex h-full flex-col items-center justify-center px-4 text-center text-muted">
          <span className="font-en text-4xl font-medium">{siteName.slice(0, 2).toUpperCase()}</span>
          <span className="mt-2 text-xs">Preview unavailable</span>
        </div>
      )}

      <span className="absolute top-3 left-3 rounded-full bg-white px-3 py-1 text-xs font-medium text-[#121317]">
        {categoryLabel}
      </span>

      {/* the arrow drops in from the corner on hover */}
      <span
        aria-hidden
        className="absolute right-3 bottom-3 flex h-11 w-11 translate-y-16 items-center justify-center rounded-full bg-shu-600 text-white transition-transform duration-700 ease-out-expo group-hover:translate-y-0 group-focus-visible:translate-y-0"
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M7 17 17 7M9 7h8v8" />
        </svg>
      </span>
    </div>
  );
}
