import Link from "next/link";
import { localePath, pick } from "@/i18n/config";
import { getI18n } from "@/i18n/dictionary";
import { getSettings } from "@/lib/content";
import { telHref } from "@/lib/contact-links";
import { LogoMark } from "@/components/logo";
import { PhoneIcon } from "@/components/icons";
import { LangSwitcher, NavLink, TextSizeToggle } from "./header-client";
import { TabBar, type TabItem } from "./tab-bar";

export async function navItems() {
  const { locale, t } = await getI18n();
  return [
    { href: localePath(locale, "/"), label: t.nav.home },
    { href: localePath(locale, "/services"), label: t.nav.services },
    { href: localePath(locale, "/equipment"), label: t.nav.equipment },
    { href: localePath(locale, "/portfolio"), label: t.nav.portfolio },
    { href: localePath(locale, "/about"), label: t.nav.about },
    { href: localePath(locale, "/contact"), label: t.nav.contact },
  ];
}

/** Logo and name on one side, tools on the other; the classic menu row sits underneath on computers. */
export async function Header() {
  const { locale, t } = await getI18n();
  const settings = await getSettings();
  const items = await navItems();
  const name = pick(settings.company.name, locale) ?? t.brand;

  return (
    <header className="relative z-50 flex-none border-b border-line bg-card pt-[env(safe-area-inset-top)]">
      <div className="wrap flex h-[var(--header-h)] items-center gap-1 sm:gap-2">
        <Link href={localePath(locale, "/")} className="flex min-w-0 items-center gap-1.5 me-auto sm:gap-2.5" aria-label={name}>
          <LogoMark className="size-10 flex-none text-ink sm:size-11" />
          <span className="flex min-w-0 flex-col leading-tight">
            <span className="line-clamp-2 text-[0.82rem] font-extrabold leading-snug sm:text-[1.15rem]">{name}</span>
            <span className="ltr hidden text-xs font-semibold tracking-wide text-ink-3 sm:block">REZAEI INDUSTRIAL GROUP</span>
          </span>
        </Link>
        <TextSizeToggle label={t.common.textSize} />
        <LangSwitcher locale={locale} label={t.common.language} />
        <a href={telHref(settings.company.phone)} className="btn btn-dark !min-h-11 !px-2.5 sm:!px-4" aria-label={t.common.call} data-track="click_call">
          <PhoneIcon />
          <span className="ltr hidden md:inline-block">{settings.company.phoneDisplay}</span>
        </a>
      </div>
      <nav aria-label={t.nav.menu} className="hidden bg-ink text-white lg:block">
        <ul className="wrap flex items-center">
          {items.map((it) => (
            <li key={it.href}>
              <NavLink href={it.href}>{it.label}</NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}

/** The five main screens; "about" is reached from the home tiles. */
export async function MobileTabs() {
  const { locale, t } = await getI18n();
  const items: TabItem[] = [
    { href: localePath(locale, "/"), label: t.nav.home, icon: "home" },
    { href: localePath(locale, "/services"), label: t.nav.services, icon: "services" },
    { href: localePath(locale, "/equipment"), label: t.nav.equipment, icon: "equipment" },
    { href: localePath(locale, "/portfolio"), label: t.nav.portfolio, icon: "portfolio" },
    { href: localePath(locale, "/contact"), label: t.nav.contactShort, icon: "contact" },
  ];
  return <TabBar items={items} label={t.nav.menu} />;
}
