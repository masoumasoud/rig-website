"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { isLocale, localeMeta, localePath, locales, type Locale } from "@/i18n/config";
import { ChevronIcon, GlobeIcon, TextSizeIcon } from "@/components/icons";
import { useLocalStorage } from "@/lib/use-local-storage";

/** Strip a leading locale segment so the path can be re-prefixed. */
function basePath(pathname: string) {
  const [, first, ...rest] = pathname.split("/");
  if (first && isLocale(first)) return `/${rest.join("/")}`;
  return pathname || "/";
}

export function isActive(pathname: string, href: string) {
  const here = basePath(pathname);
  const target = basePath(href);
  return target === "/" ? here === "/" : here === target || here.startsWith(`${target}/`);
}

export function LangSwitcher({ locale, label }: { locale: Locale; label: string }) {
  const pathname = usePathname();
  const ref = useRef<HTMLDetailsElement>(null);
  const path = basePath(pathname);

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) ref.current.open = false;
    };
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, []);

  return (
    <details ref={ref} className="relative">
      <summary
        className="flex min-h-12 cursor-pointer list-none items-center gap-1.5 rounded-xl px-3 font-bold hover:bg-paper-2 [&::-webkit-details-marker]:hidden"
        aria-label={label}
      >
        <GlobeIcon className="size-6" />
        <span className="hidden sm:inline">{localeMeta[locale].label}</span>
        <ChevronIcon className="size-4" />
      </summary>
      <ul className="card absolute end-0 top-full z-50 mt-2 min-w-44 p-2">
        {locales.map((l) => (
          <li key={l}>
            <Link
              href={localePath(l, path)}
              hrefLang={localeMeta[l].hreflang}
              lang={l}
              aria-current={l === locale ? "true" : undefined}
              className="flex min-h-12 items-center rounded-lg px-3 font-semibold hover:bg-paper-2 aria-[current]:bg-ink aria-[current]:text-white"
              prefetch={false}
            >
              {localeMeta[l].label}
            </Link>
          </li>
        ))}
      </ul>
    </details>
  );
}

export function TextSizeToggle({ label }: { label: string }) {
  const [stored, setStored] = useLocalStorage("rig-text");
  const large = stored === "lg";
  const toggle = () => {
    const next = !large;
    if (next) document.documentElement.dataset.text = "lg";
    else delete document.documentElement.dataset.text;
    setStored(next ? "lg" : null);
  };
  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={large}
      title={label}
      className="flex min-h-12 min-w-12 items-center justify-center gap-1 rounded-xl px-2 font-bold hover:bg-paper-2 aria-pressed:bg-ink aria-pressed:text-white"
    >
      <TextSizeIcon className="size-6" />
      <span className="sr-only">{label}</span>
    </button>
  );
}

export function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  const pathname = usePathname();
  const active = isActive(pathname, href);
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className="flex min-h-11 items-center border-b-4 border-transparent px-4 font-bold text-white/85 hover:bg-white/10 hover:text-white aria-[current]:border-accent aria-[current]:text-white"
    >
      {children}
    </Link>
  );
}
