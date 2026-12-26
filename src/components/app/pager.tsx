"use client";

import { Children, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ArrowIcon } from "@/components/icons";

/**
 * How a list is cut into screenfuls. `cols` must match the grid columns in `className`
 * (below 768px, from 768px, from 1280px). Heights are in rem; "wide" is a desktop window.
 */
export type PagerLayout = {
  cols: { base: number; md: number; xl: number };
  /** Smallest comfortable row, and the most a row may grow to. */
  row: { tall: number; wide: number };
  max: { tall: number; wide: number };
  /** Height taken by everything else on the screen (header, title, tabs, navigation). */
  reserve: { tall: number; wide: number };
};

const CONTROLS = 3.5;

const subscribe = (cb: () => void) => {
  window.addEventListener("resize", cb);
  // The A+ button changes the root font size without a resize.
  const observer = new MutationObserver(cb);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-text"] });
  return () => {
    window.removeEventListener("resize", cb);
    observer.disconnect();
  };
};

/** "rows per page : row limit" for the current window. */
function measure(layout: PagerLayout, total: number): string {
  const { innerWidth: w, innerHeight: h } = window;
  const font = parseFloat(getComputedStyle(document.documentElement).fontSize);
  const mode = w >= 1024 && w > h ? "wide" : "tall";
  const cols = w >= 1280 ? layout.cols.xl : w >= 768 ? layout.cols.md : layout.cols.base;
  // Very short windows scroll as a whole page, so there is nothing to cut.
  if (h < 520) return `${cols}:${Math.ceil(total / cols)}:${layout.max[mode]}:page`;
  const space = h / font - layout.reserve[mode];
  let rows = Math.max(1, Math.floor(space / layout.row[mode]));
  if (cols * rows < total) rows = Math.max(1, Math.floor((space - CONTROLS) / layout.row[mode]));
  // The window size is part of the answer, so that a trimmed page is measured afresh after a change.
  return `${cols}:${rows}:${layout.max[mode]}:${w}x${h}x${font}`;
}

/**
 * Shows a list one screenful at a time, with big previous / next buttons instead of scrolling.
 * With `single`, shows one item that takes all the height there is (photo viewer).
 */
export function Pager({
  children,
  layout,
  single,
  className,
  labels,
  digits,
}: {
  children: React.ReactNode;
  layout?: PagerLayout;
  single?: boolean;
  className: string;
  labels: { prev: string; next: string; pageOf: string };
  digits: "fa" | "latin";
}) {
  const items = Children.toArray(children);
  const measured = useSyncExternalStore(
    subscribe,
    () => (layout ? measure(layout, items.length) : "1:1:0"),
    () => (layout ? `${layout.cols.xl}:3:${layout.max.wide}` : "1:1:0"),
  );
  const [cols, estimate, max] = measured.split(":", 3).map(Number);
  // The estimate can be too hopeful (long words, large text): drop rows until the page really fits.
  const [trim, setTrim] = useState({ for: "", rows: 0 });
  const rows = Math.max(1, estimate - (trim.for === measured ? trim.rows : 0));
  const list = useRef<HTMLUListElement>(null);
  const [page, setPage] = useState(0);
  const size = cols * rows;
  const pages = Math.max(1, Math.ceil(items.length / size));
  const current = Math.min(page, pages - 1);
  const rowsShown = Math.max(1, Math.min(rows, Math.ceil(items.length / cols)));

  useEffect(() => {
    const ul = list.current;
    if (!ul || single || rows <= 1 || measured.endsWith(":page")) return;
    // Also runs when a hidden tab is shown, since the list gets its size then.
    const observer = new ResizeObserver(() => {
      if (ul.clientHeight && ul.scrollHeight - ul.clientHeight > 2) {
        setTrim((old) => ({ for: measured, rows: (old.for === measured ? old.rows : 0) + 1 }));
      }
    });
    observer.observe(ul);
    return () => observer.disconnect();
  }, [measured, rows, current, single]);
  const n = (v: number) => (digits === "fa" ? v.toLocaleString("fa-IR") : String(v));

  return (
    <div className={`shrinks flex min-h-0 flex-col gap-2.5 ${single ? "!flex-1" : ""}`}>
      <ul
        ref={list}
        className={`min-h-0 overflow-y-auto ${single ? "flex flex-1 flex-col" : "grid shrink"} ${className}`}
        style={single ? undefined : { flexBasis: `${rowsShown * max}rem`, gridTemplateRows: `repeat(${rowsShown}, minmax(min-content, 1fr))` }}
      >
        {items.map((child, i) => (
          <li key={i} className={`flex min-h-0 min-w-0 flex-col ${single ? "flex-1" : ""} ${Math.floor(i / size) === current ? "" : "js-off"}`}>
            {child}
          </li>
        ))}
      </ul>
      {pages > 1 && (
        <div className="js-only flex flex-none flex-wrap items-center justify-center gap-2">
          <button type="button" className="btn btn-outline pager-btn" disabled={current === 0} onClick={() => setPage(current - 1)}>
            <ArrowIcon className="rotate-180 max-[25rem]:hidden" />
            {labels.prev}
          </button>
          <p className="min-w-14 text-center font-bold" aria-live="polite">
            {labels.pageOf.replace("{page}", n(current + 1)).replace("{total}", n(pages))}
          </p>
          <button type="button" className="btn btn-dark pager-btn" disabled={current === pages - 1} onClick={() => setPage(current + 1)}>
            {labels.next}
            <ArrowIcon className="max-[25rem]:hidden" />
          </button>
        </div>
      )}
    </div>
  );
}
