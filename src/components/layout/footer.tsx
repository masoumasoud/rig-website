import { num, pick } from "@/i18n/config";
import { getI18n } from "@/i18n/dictionary";
import { currentYear, getSettings } from "@/lib/content";
import { telHref } from "@/lib/contact-links";
import { ClockIcon, PhoneIcon, PinIcon } from "@/components/icons";

/** A slim status line with the address and numbers; phones use the tab bar instead. */
export async function Footer() {
  const { locale, t } = await getI18n();
  const [settings, year] = await Promise.all([getSettings(), currentYear()]);
  const c = settings.company;
  const name = pick(c.name, locale) ?? t.brand;

  return (
    <footer className="blueprint hidden flex-none text-[0.82rem] lg:block">
      <div className="wrap flex items-center gap-6 py-2">
        <p className="flex min-w-0 items-center gap-2">
          <PinIcon className="size-4 flex-none" />
          <span className="truncate">{pick(c.address, locale)}</span>
        </p>
        <p className="flex flex-none items-center gap-2">
          <PhoneIcon className="size-4" />
          <a href={telHref(c.mobile)} className="ltr -my-2 inline-block py-2 hover:underline">
            {c.mobileDisplay}
          </a>
        </p>
        <p className="flex flex-none items-center gap-2">
          <ClockIcon className="size-4" />
          {t.footer.hoursValue}
        </p>
        <p className="ms-auto hidden flex-none text-white/75 xl:block">
          © {num(year, locale)} {name}
        </p>
      </div>
    </footer>
  );
}
