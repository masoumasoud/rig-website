import type { Metadata } from "next";
import Link from "next/link";
import { localePath, pick } from "@/i18n/config";
import { getI18n } from "@/i18n/dictionary";
import { getPage, getServices } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbLd, graph, serviceLd, webPageLd } from "@/lib/structured-data";
import { JsonLd } from "@/components/json-ld";
import { Screen } from "@/components/app/screen";
import { Fill } from "@/components/app/fill";
import { Art } from "@/components/app/art";
import { stockPhotos } from "@/content/slides";
import { Drawing, serviceDrawing } from "@/components/drawings";
import { ChevronIcon, ServiceIcon } from "@/components/icons";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getI18n();
  const page = pick(await getPage("services"), locale) ?? {};
  return pageMetadata({
    locale,
    path: "/services",
    title: page.metaTitle ?? t.services.title,
    description: page.metaDescription ?? t.services.lead,
    siteName: t.brand,
    ogKey: "services",
  });
}

export default async function ServicesPage() {
  const { locale, t } = await getI18n();
  const [services, pageData, homeData] = await Promise.all([getServices(), getPage("services"), getPage("home")]);
  const page = pick(pageData, locale) ?? {};
  const home = pick(homeData, locale) ?? {};
  const crumbs = [
    { name: t.common.breadcrumbHome, path: "/" },
    { name: t.nav.services, path: "/services" },
  ];

  return (
    <Screen locale={locale} crumbs={crumbs} title={t.services.title}>
      <ul className="shrinks service-grid">
        {services.map((s) => {
          const text = pick(s.text, locale);
          if (!text) return null;
          return (
            <li key={s.slug} className="min-h-0">
              <Link
                href={localePath(locale, `/services/${s.slug}`)}
                className="card flex h-full flex-col overflow-hidden hover:border-ink wide:[@media(max-height:519px)]:h-auto"
              >
                <span className="blueprint relative hidden min-h-0 flex-1 text-white/90 wide:block">
                  <Drawing name={serviceDrawing[s.slug] ?? "mill"} className="absolute inset-[8%] size-[84%]" />
                </span>
                <span className="service-row flex flex-1 items-center gap-2.5 px-2 py-1.5 sm:gap-3 sm:px-2.5 sm:py-2 wide:flex-none wide:flex-col wide:gap-1 wide:p-2.5 wide:text-center">
                  <span className="service-mark flex size-9 flex-none items-center justify-center rounded-lg bg-ink text-white sm:size-10 wide:hidden">
                    <ServiceIcon name={s.icon} className="size-6" />
                  </span>
                  <span className="min-w-0 flex-1 wide:flex-none">
                    <h2 className="text-[0.95rem] leading-snug break-words hyphens-auto md:text-base">{text.title}</h2>
                    <span className="line-clamp-1 text-sm leading-normal text-ink-2 max-sm:hidden wide:line-clamp-2 wide:max-xl:hidden">{text.summary}</span>
                  </span>
                  <ChevronIcon className="service-mark size-5 flex-none -rotate-90 text-ink-3 rtl:rotate-90 wide:hidden" />
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
      <Fill>
        <Art
          photos={[stockPhotos["special-machines"], stockPhotos["cnc-milling"]]}
          label={t.ui.samplePhoto}
          cta={{ title: home.ctaTitle, href: `${localePath(locale, "/contact")}#quote`, action: t.common.requestQuote }}
        />
      </Fill>
      <JsonLd
        data={graph(
          webPageLd({
            locale,
            path: "/services",
            name: page.metaTitle ?? t.services.title,
            description: page.metaDescription ?? t.services.lead,
            type: "CollectionPage",
          }),
          breadcrumbLd(locale, "/services", crumbs),
          ...services.map((s) => serviceLd(s, locale)),
        )}
      />
    </Screen>
  );
}
