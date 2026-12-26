import type { Metadata } from "next";
import { pick } from "@/i18n/config";
import { getI18n } from "@/i18n/dictionary";
import { getEquipment, getPage } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbLd, equipmentListLd, graph, webPageLd } from "@/lib/structured-data";
import { JsonLd } from "@/components/json-ld";
import { Screen } from "@/components/app/screen";
import { Tabs } from "@/components/app/tabs";
import { Pager, type PagerLayout } from "@/components/app/pager";
import { Fill } from "@/components/app/fill";
import { Art } from "@/components/app/art";
import { stockPhotos } from "@/content/slides";
import { Drawing } from "@/components/drawings";

const machineLayout: PagerLayout = {
  cols: { base: 1, md: 2, xl: 3 },
  row: { tall: 7, wide: 8 },
  max: { tall: 8.5, wide: 12 },
  reserve: { tall: 14, wide: 15 },
};

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getI18n();
  const page = pick(await getPage("equipment"), locale) ?? {};
  return pageMetadata({
    locale,
    path: "/equipment",
    title: page.metaTitle ?? t.equipment.title,
    description: page.metaDescription ?? t.equipment.lead,
    siteName: t.brand,
    ogKey: "equipment",
  });
}

export default async function EquipmentPage() {
  const { locale, t } = await getI18n();
  const [items, pageData] = await Promise.all([getEquipment(), getPage("equipment")]);
  const page = pick(pageData, locale) ?? {};
  const machines = items.filter((e) => e.kind === "machine");
  const measures = items.filter((e) => e.kind === "measure");
  const crumbs = [
    { name: t.common.breadcrumbHome, path: "/" },
    { name: t.nav.equipment, path: "/equipment" },
  ];

  return (
    <Screen locale={locale} crumbs={crumbs} title={t.equipment.title}>
      <Tabs
        expand="columns"
        columns="minmax(0, 3fr) minmax(0, 1fr)"
        label={t.ui.sections}
        tabs={[
          {
            id: "machines",
            label: t.equipment.machines,
            content: (
              <>
                <h2 className="tabs-heading text-lg">{t.equipment.machines}</h2>
                <Pager
                  layout={machineLayout}
                  className="gap-2 md:grid-cols-2 xl:grid-cols-3"
                  labels={t.ui}
                  digits={locale === "fa" ? "fa" : "latin"}
                >
                  {machines.map((m) => {
                    const text = pick(m.text, locale);
                    return (
                      <div key={m.id} className="card flex h-full min-w-0 gap-2.5 p-2">
                        <div className="blueprint relative min-h-18 w-[30%] max-w-44 min-w-18 flex-none self-stretch rounded-lg text-white/90">
                          <Drawing name={m.drawing} className="absolute inset-1.5 size-[calc(100%-0.75rem)]" />
                        </div>
                        <div className="flex min-w-0 flex-1 flex-col justify-center">
                          <h3 className="text-base leading-snug break-words hyphens-auto">{text?.name}</h3>
                          {m.specs.length > 0 ? (
                            <dl className="text-[0.82rem] leading-relaxed">
                              {m.specs.map((sp, j) => (
                                <div key={j} className="flex flex-wrap justify-between gap-x-2 border-b border-dashed border-line last:border-0">
                                  <dt className="text-ink-2">{pick(sp.label, locale)}</dt>
                                  <dd className="font-bold">{pick(sp.value, locale)}</dd>
                                </div>
                              ))}
                            </dl>
                          ) : (
                            <p className="text-[0.82rem] leading-relaxed text-ink-2">{text?.description}</p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </Pager>
                <Fill>
                  <Art photos={[stockPhotos["cnc-turning"], stockPhotos["wire-edm"]]} label={t.ui.samplePhoto} />
                </Fill>
              </>
            ),
          },
          {
            id: "measures",
            label: t.equipment.measures,
            content: (
              <>
                <h2 className="tabs-heading text-lg">{t.equipment.measures}</h2>
                <ul className="grid gap-2 md:grid-cols-2 wide:grid-cols-1">
                  {measures.map((m) => {
                    const text = pick(m.text, locale);
                    return (
                      <li key={m.id} className="card flex min-w-0 items-center gap-2.5 p-2">
                        <div className="blueprint relative size-14 flex-none rounded-lg text-white/90">
                          <Drawing name={m.drawing} className="absolute inset-1 size-[calc(100%-0.5rem)]" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <h3 className="text-[0.95rem] leading-snug break-words hyphens-auto">{text?.name}</h3>
                          <p className="line-clamp-2 text-[0.82rem] leading-normal text-ink-2">{text?.description}</p>
                        </div>
                      </li>
                    );
                  })}
                </ul>
                <Fill>
                  <Art photos={[stockPhotos.measure, stockPhotos.hero]} label={t.ui.samplePhoto} />
                </Fill>
              </>
            ),
          },
        ]}
      />
      <JsonLd
        data={graph(
          webPageLd({
            locale,
            path: "/equipment",
            name: page.metaTitle ?? t.equipment.title,
            description: page.metaDescription ?? t.equipment.lead,
          }),
          breadcrumbLd(locale, "/equipment", crumbs),
          equipmentListLd(items, locale),
        )}
      />
    </Screen>
  );
}
