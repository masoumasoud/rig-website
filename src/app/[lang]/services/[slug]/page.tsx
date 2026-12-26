import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { localePath, pick } from "@/i18n/config";
import { getI18n } from "@/i18n/dictionary";
import { getEquipment, getServices, getService } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbLd, graph, serviceLd, webPageLd } from "@/lib/structured-data";
import { JsonLd } from "@/components/json-ld";
import { Screen } from "@/components/app/screen";
import { Tabs } from "@/components/app/tabs";
import { SamplePhoto } from "@/components/app/sample-photo";
import { Fill } from "@/components/app/fill";
import { Art, DrawingArt } from "@/components/app/art";
import { stockPhotos, type StockPhoto } from "@/content/slides";
import { serviceDrawing } from "@/components/drawings";
import { ArrowIcon, CheckIcon } from "@/components/icons";

export async function generateStaticParams() {
  const services = await getServices();
  return services.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/services/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const { locale, t } = await getI18n();
  const service = await getService(slug);
  const text = service && pick(service.text, locale);
  if (!text) return {};
  return pageMetadata({
    locale,
    path: `/services/${slug}`,
    title: text.metaTitle || text.title,
    description: text.metaDescription || text.summary,
    siteName: t.brand,
    ogKey: `s-${slug}`,
  });
}

export default async function ServicePage({ params }: PageProps<"/[lang]/services/[slug]">) {
  const { slug } = await params;
  const { locale, t } = await getI18n();
  const [service, services, equipment] = await Promise.all([getService(slug), getServices(), getEquipment()]);
  const text = service && pick(service.text, locale);
  if (!service || !text) notFound();

  const path = `/services/${slug}`;
  const crumbs = [
    { name: t.common.breadcrumbHome, path: "/" },
    { name: t.nav.services, path: "/services" },
    { name: text.title, path },
  ];
  const drawing = serviceDrawing[slug] ?? "mill";
  const photo = (stockPhotos as Record<string, StockPhoto | undefined>)[slug];
  const relatedMachines = equipment.filter((e) => e.drawing === drawing && e.kind === "machine");
  const next = services[(services.findIndex((s) => s.slug === slug) + 1) % services.length];

  return (
    <Screen
      locale={locale}
      crumbs={crumbs}
      title={text.title}
      side={photo ? <SamplePhoto photo={photo} label={t.ui.samplePhoto} sizes="(min-width: 1024px) 45vw, 100vw" /> : <DrawingArt name={drawing} />}
    >
      <Tabs
        expand="stack"
        label={t.ui.sections}
        tabs={[
          {
            id: "description",
            label: t.ui.description,
            content: (
              <>
                <div className="card p-3 md:p-5">
                  <div className="prose-rig [&>:last-child]:mb-0" dangerouslySetInnerHTML={{ __html: text.body }} />
                </div>
                {/* On a desktop window the side column already shows the first picture, so show another. */}
                <Fill>
                  <div className="size-full wide:hidden">
                    {photo ? <SamplePhoto photo={photo} label={t.ui.samplePhoto} sizes="(min-width: 640px) 90vw, 100vw" /> : <DrawingArt name={drawing} />}
                  </div>
                  <div className="hidden size-full wide:block">
                    <Art photos={[photo ? stockPhotos.measure : stockPhotos["special-machines"]]} label={t.ui.samplePhoto} />
                  </div>
                </Fill>
              </>
            ),
          },
          {
            id: "technical",
            label: t.ui.technical,
            content: (
              <>
                <h2 className="tabs-heading text-lg">{t.ui.technical}</h2>
                <div className="grid gap-2 sm:grid-cols-2">
                  {text.bullets?.length ? (
                    <ul className="card space-y-1 p-3">
                      {text.bullets.map((b) => (
                        <li key={b} className="flex items-center gap-2 font-bold">
                          <CheckIcon className="size-5 flex-none text-ok" />
                          {b}
                        </li>
                      ))}
                    </ul>
                  ) : null}
                  {relatedMachines.map((m) => (
                    <div key={m.id} className="card p-3">
                      <h3 className="text-base">{pick(m.text, locale)?.name}</h3>
                      <dl className="mt-1 text-[0.9rem]">
                        {m.specs.map((sp, i) => (
                          <div key={i} className="flex flex-wrap justify-between gap-x-4 border-b border-dashed border-line py-0.5 last:border-0">
                            <dt className="text-ink-2">{pick(sp.label, locale)}</dt>
                            <dd className="font-bold">{pick(sp.value, locale)}</dd>
                          </div>
                        ))}
                      </dl>
                    </div>
                  ))}
                </div>
                {/* Where the drawing already stands beside the text, show the measuring photo instead. */}
                <Fill>{photo ? <DrawingArt name={drawing} /> : <Art photos={[stockPhotos.measure]} label={t.ui.samplePhoto} />}</Fill>
              </>
            ),
          },
        ]}
      />
      <div className="flex flex-none flex-wrap justify-center gap-2">
        <Link href={`${localePath(locale, "/contact")}?service=${slug}#quote`} className="btn btn-primary">
          {t.common.requestQuote}
          <ArrowIcon />
        </Link>
        <Link href={localePath(locale, "/services")} className="btn btn-outline">
          {t.common.allServices}
        </Link>
        {next && (
          <Link href={localePath(locale, `/services/${next.slug}`)} className="btn btn-outline hidden md:inline-flex">
            {pick(next.text, locale)?.title}
            <ArrowIcon />
          </Link>
        )}
      </div>
      <JsonLd
        data={graph(
          webPageLd({ locale, path, name: text.metaTitle || text.title, description: text.metaDescription || text.summary }),
          breadcrumbLd(locale, path, crumbs),
          serviceLd(service, locale),
        )}
      />
    </Screen>
  );
}
