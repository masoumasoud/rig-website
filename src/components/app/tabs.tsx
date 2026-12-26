"use client";

import { useEffect, useId, useState } from "react";

export type Tab = { id: string; label: string; content: React.ReactNode };

/**
 * Every panel stays in the HTML (search engines and no-JS visitors see all of it);
 * only the chosen one is shown. `#<tab id>` in the address opens that tab.
 * With `expand`, a desktop window shows all panels at once, side by side or stacked.
 */
export function Tabs({
  tabs,
  label,
  expand,
  columns,
}: {
  tabs: Tab[];
  label: string;
  expand?: "columns" | "stack";
  /** CSS grid template used by `expand="columns"`. */
  columns?: string;
}) {
  const uid = useId();
  const [active, setActive] = useState(tabs[0]?.id);
  const ids = tabs.map((t) => t.id).join(" ");

  useEffect(() => {
    const fromHash = () => {
      const hash = window.location.hash.slice(1);
      if (ids.split(" ").includes(hash)) setActive(hash);
    };
    // Client-side links to the same page do not fire `hashchange`, so also look after clicks.
    const later = () => window.setTimeout(fromHash, 50);
    const first = later();
    window.addEventListener("hashchange", fromHash);
    document.addEventListener("click", later);
    return () => {
      window.clearTimeout(first);
      window.removeEventListener("hashchange", fromHash);
      document.removeEventListener("click", later);
    };
  }, [ids]);

  const choose = (id: string) => {
    setActive(id);
    history.replaceState(history.state, "", `#${id}`);
  };

  return (
    <div
      className={`shrinks flex min-h-0 flex-1 flex-col gap-2.5 ${expand ? `tabs-${expand}` : ""}`}
      style={columns ? ({ "--tabs-cols": columns } as React.CSSProperties) : undefined}
    >
      <div role="tablist" aria-label={label} className="flex flex-none flex-wrap gap-1.5">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            id={`${uid}-${t.id}`}
            aria-selected={t.id === active}
            aria-controls={`${uid}-${t.id}-panel`}
            onClick={() => choose(t.id)}
            className="tab"
          >
            {t.label}
          </button>
        ))}
      </div>
      {tabs.map((t) => (
        <div
          key={t.id}
          role="tabpanel"
          id={`${uid}-${t.id}-panel`}
          aria-labelledby={`${uid}-${t.id}`}
          className={`tabpanel flex min-h-0 min-w-0 flex-1 flex-col gap-2.5 overflow-y-auto ${t.id === active ? "" : "js-off"}`}
        >
          {t.content}
        </div>
      ))}
    </div>
  );
}
