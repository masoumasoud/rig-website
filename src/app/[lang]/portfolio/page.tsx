import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { localePath, pick } from "@/i18n/config";
import { getI18n } from "@/i18n/dictionary";
import { getMedia, getPage, getProjects } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbLd, graph, webPageLd } from "@/lib/structured-data";
import { JsonLd } from "@/components/json-ld";
import { Screen } from "@/components/app/screen";
import { Pager, type PagerLayout } from "@/components/app/pager";
import { Fill } from "@/components/app/fill";
import { Art } from "@/components/app/art";
import { stockPhotos } from "@/content/slides";
import { Drawing } from "@/components/drawings";

const projectLayout: PagerLayout = {
  cols: { base: 2, md: 3, xl: 4 },
  row: { tall: 10, wide: 12 },
  max: { tall: 14, wide: 20 },
  reserve: { tall: 11, wide: 13 },
};

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getI18n();
  const page = pick(await getPage("portfolio"), locale) ?? {};
  return pageMetadata({
    locale,
    path: "/portfolio",
    title: page.metaTitle ?? t.portfolio.title,
    description: page.metaDescription ?? t.portfolio.lead,
    siteName: t.brand,
    ogKey: "portfolio",
  });
}

export default async function PortfolioPage() {
  const { locale, t } = await getI18n();
  const [projects, pageData, homeData] = await Promise.all([getProjects(), getPage("portfolio"), getPage("home")]);
  const page = pick(pageData, locale) ?? {};
  const home = pick(homeData, locale) ?? {};
  const quote = `${localePath(locale, "/contact")}#quote`;
  const covers = await getMedia(projects.map((p) => p.imageIds[0]).filter((id): id is number => id != null));
  const coverOf = (id?: number) => covers.find((m) => m.id === id);
  const crumbs = [
    { name: t.common.breadcrumbHome, path: "/" },
    { name: t.nav.portfolio, path: "/portfolio" },
  ];

  return (
    <Screen
      locale={locale}
      crumbs={crumbs}
      title={t.portfolio.title}
      side={projects.length === 0 ? <Art photos={[stockPhotos["special-machines"], stockPhotos.measure]} label={t.ui.samplePhoto} /> : undefined}
    >
      {projects.length === 0 ? (
        <>
          <div className="card flex flex-col items-center gap-3 p-3 text-center sm:flex-row sm:gap-5 sm:text-start wide:flex-col wide:p-5 wide:text-center">
            <div className="blueprint relative h-32 w-full flex-none rounded-lg text-white/90 sm:w-64 wide:h-44 wide:w-full">
              <Drawing name="caliper" className="absolute inset-3 size-[calc(100%-1.5rem)]" />
            </div>
            <div className="flex flex-col items-center gap-3 sm:items-start wide:items-center">
              <p className="text-ink-2">{t.common.comingSoon}</p>
              <Link href={quote} className="btn btn-primary">
                {t.common.requestQuote}
              </Link>
            </div>
          </div>
          <Fill>
            <Art photos={[stockPhotos["cnc-milling"], stockPhotos["cnc-turning"]]} label={t.ui.samplePhoto} />
          </Fill>
        </>
      ) : (
        <>
          <Pager layout={projectLayout} className="grid-cols-2 gap-2 md:grid-cols-3 xl:grid-cols-4" labels={t.ui} digits={locale === "fa" ? "fa" : "latin"}>
            {projects.map((p) => {
              const text = pick(p.text, locale);
              const cover = coverOf(p.imageIds[0]);
              return (
                <Link key={p.slug} href={localePath(locale, `/portfolio/${p.slug}`)} className="card group flex h-full min-w-0 flex-col overflow-hidden">
                  <div className="relative min-h-24 flex-1 bg-paper-2">
                    {cover ? (
                      <Image
                        src={`/media/${cover.file}`}
                        alt={pick(cover.alt, locale) ?? text?.title ?? ""}
                        fill
                        sizes="(min-width: 1280px) 25vw, (min-width: 768px) 33vw, 50vw"
                        className="object-cover"
                      />
                    ) : (
                      <div className="blueprint absolute inset-0 text-white/90">
                        <Drawing name="mill" className="absolute inset-4 size-[calc(100%-2rem)]" />
                      </div>
                    )}
                  </div>
                  <div className="flex-none p-2">
                    <h2 className="line-clamp-3 text-[0.9rem] leading-snug break-words group-hover:underline sm:text-base">{text?.title}</h2>
                    <p className="line-clamp-1 text-sm text-ink-2">{text?.summary}</p>
                  </div>
                </Link>
              );
            })}
          </Pager>
          <Fill>
            <Art
              photos={[stockPhotos["special-machines"], stockPhotos.measure]}
              label={t.ui.samplePhoto}
              cta={{ title: home.ctaTitle, href: quote, action: t.common.requestQuote }}
            />
          </Fill>
        </>
      )}
      <JsonLd
        data={graph(
          webPageLd({
            locale,
            path: "/portfolio",
            name: page.metaTitle ?? t.portfolio.title,
            description: page.metaDescription ?? t.portfolio.lead,
            type: "CollectionPage",
          }),
          breadcrumbLd(locale, "/portfolio", crumbs),
        )}
      />
    </Screen>
  );
}
