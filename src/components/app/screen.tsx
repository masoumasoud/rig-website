import Link from "next/link";
import { localePath, type Locale } from "@/i18n/config";
import { Fill } from "./fill";

export type Crumb = { name: string; path: string };

/**
 * One app screen: a short title bar and a body below it. Content keeps its natural height; free
 * room goes to pictures (`Fill` inside the content, `side` next to it on desktop windows).
 * The body only scrolls on its own when the window is too small to hold it.
 */
export function Screen({
  locale,
  crumbs,
  title,
  side,
  children,
}: {
  locale: Locale;
  crumbs: Crumb[];
  title: string;
  side?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="screen wrap">
      <header className="flex-none py-2">
        <nav aria-label="breadcrumb" className="hidden md:block">
          <ol className="flex flex-wrap items-center gap-x-2 text-[0.85rem] text-ink-2">
            {crumbs.map((c, i) => (
              <li key={c.path} className="flex items-center gap-2">
                {i > 0 && <span aria-hidden="true">/</span>}
                {i < crumbs.length - 1 ? (
                  <Link href={localePath(locale, c.path)} className="relative -my-2 inline-block py-2 underline-offset-4 hover:underline">
                    {c.name}
                  </Link>
                ) : (
                  <span aria-current="page">{c.name}</span>
                )}
              </li>
            ))}
          </ol>
        </nav>
        <h1 className="text-[clamp(1.2rem,1rem+0.8vw,1.55rem)]">{title}</h1>
      </header>
      {side ? (
        <div className="screen-body screen-split">
          <div className="screen-main">{children}</div>
          <Fill>{side}</Fill>
        </div>
      ) : (
        <div className="screen-body">{children}</div>
      )}
    </div>
  );
}
