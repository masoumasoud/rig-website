"use client";

import { Children, useEffect, useRef, useState } from "react";
import { ChevronIcon } from "@/components/icons";

/** Classic picture slider: arrows, dots, pause, swipe. Slides are rendered on the server. */
export function Slider({
  children,
  labels,
}: {
  children: React.ReactNode;
  labels: { slider: string; prev: string; next: string; pause: string; play: string };
}) {
  const slides = Children.toArray(children);
  const total = slides.length;
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [held, setHeld] = useState(false);
  const touch = useRef<number | null>(null);

  const go = (i: number) => setIndex((i + total) % total);

  useEffect(() => {
    if (paused || held || total < 2 || document.documentElement.dataset.motion === "none") return;
    const id = window.setTimeout(() => setIndex((i) => (i + 1) % total), 7000);
    return () => window.clearTimeout(id);
  }, [index, paused, held, total]);

  const rtl = () => document.documentElement.dir === "rtl";

  return (
    <section
      aria-roledescription="carousel"
      aria-label={labels.slider}
      className="relative h-full overflow-hidden bg-ink"
      onPointerEnter={(e) => e.pointerType === "mouse" && setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setHeld(false)}
      onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touch.current === null) return;
        const dx = e.changedTouches[0].clientX - touch.current;
        touch.current = null;
        if (Math.abs(dx) > 40) go(index + (dx < 0 !== rtl() ? 1 : -1));
      }}
    >
      <div className="h-full">
        {slides.map((slide, i) => (
          <div
            key={i}
            className="slide absolute inset-0"
            data-active={i === index || undefined}
            aria-roledescription="slide"
            inert={i !== index}
          >
            {slide}
          </div>
        ))}
      </div>
      {total > 1 && (
        <div className="js-only">
          <button type="button" className="slider-btn absolute start-2 top-2 lg:start-4 lg:top-1/2 lg:-translate-y-1/2" onClick={() => go(index - 1)} aria-label={labels.prev}>
            <ChevronIcon className="size-6 rotate-90 rtl:-rotate-90" />
          </button>
          <button type="button" className="slider-btn absolute end-2 top-2 lg:end-4 lg:top-1/2 lg:-translate-y-1/2" onClick={() => go(index + 1)} aria-label={labels.next}>
            <ChevronIcon className="size-6 -rotate-90 rtl:rotate-90" />
          </button>
          <div className="absolute inset-x-0 bottom-1 flex items-center justify-center">
            {slides.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => go(i)}
                aria-label={String(i + 1)}
                aria-current={i === index || undefined}
                className="flex h-11 w-7 cursor-pointer items-center justify-center"
              >
                <span className={`block size-3 rounded-full ${i === index ? "scale-125 bg-accent" : "bg-white/70"}`} />
              </button>
            ))}
            <button type="button" className="ms-2 flex size-11 cursor-pointer items-center justify-center text-white" onClick={() => setPaused(!paused)} aria-label={paused ? labels.play : labels.pause}>
              <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden="true">
                <path d={paused ? "M7 4l13 8-13 8z" : "M6 4h4v16H6zM14 4h4v16h-4z"} />
              </svg>
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
