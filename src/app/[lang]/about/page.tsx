import type { Metadata } from "next";
import { num, pick } from "@/i18n/config";
import { getI18n } from "@/i18n/dictionary";
import { currentYear, getFaqs, getPage, getSettings } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbLd, faqLd, graph, webPageLd } from "@/lib/structured-data";
import { JsonLd } from "@/components/json-ld";
import { Screen } from "@/components/app/screen";
import { Tabs } from "@/components/app/tabs";
import { Fill } from "@/components/app/fill";
import { Art } from "@/components/app/art";
import { stockPhotos } from "@/content/slides";
import { CheckIcon } from "@/components/icons";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getI18n();
  const home = pick(await getPage("home"), locale) ?? {};
  return pageMetadata({
    locale,
    path: "/about",
    title: t.nav.about,
    description: (home.aboutBody ?? "").slice(0, 160),
    siteName: t.brand,
  });
}

export default async function AboutPage() {
  const { locale, t } = await getI18n();
  const [pageData, faqRows, settings, year] = await Promise.all([getPage("home"), getFaqs(), getSettings(), currentYear()]);
  const page = pick(pageData, locale) ?? {};
  const faqs = faqRows.map((f) => pick(f.text, locale)).filter((f) => f !== undefined);
  const crumbs = [
    { name: t.common.breadcrumbHome, path: "/" },
    { name: t.nav.about, path: "/about" },
  ];
  const stats = [
    { value: num(year - settings.company.foundingYear, locale), label: t.home.statsYears },
    { value: `${num("0.01", locale)} ${t.common.mm}`, label: t.home.statsPrecision },
    { value: t.home.statsMinOrderValue, label: t.home.statsMinOrder },
  ];

  return (
    <Screen locale={locale} crumbs={crumbs} title={t.nav.about} side={<Art photos={[stockPhotos.hero, stockPhotos["special-machines"]]} label={t.ui.samplePhoto} />}>
      <Tabs
        label={t.ui.sections}
        tabs={[
          {
            id: "story",
            label: t.ui.story,
            content: (
              <>
              <div className="card flex flex-col gap-3 p-4 md:p-5">
                <div>
                  <h2 className="text-xl md:text-2xl">{page.aboutTitle}</h2>
                  <p className="mt-1 max-w-3xl text-[0.95rem] text-ink-2 md:text-base">{page.aboutBody}</p>
                </div>
                <dl className="grid grid-cols-3 gap-2 text-center max-sm:[@media(max-height:700px)]:hidden">
                  {stats.map((s) => (
                    <div key={s.label} className="flex flex-col-reverse justify-end rounded-lg bg-paper-2 p-2">
                      <dt className="text-[0.78rem] leading-normal break-words hyphens-auto text-ink-2">{s.label}</dt>
                      <dd className="text-[min(1.125rem,4.2vw)] font-extrabold md:text-2xl">{s.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
              <Fill>
                <Art photos={[stockPhotos["cnc-milling"], stockPhotos["cnc-turning"]]} label={t.ui.samplePhoto} />
              </Fill>
              </>
            ),
          },
          {
            id: "process",
            label: t.ui.process,
            content: (
              <>
              <ol className="grid gap-1.5 md:grid-cols-2 md:gap-2.5">
                {t.home.process.map((s, i) => (
                  <li key={s.t} className="card flex items-start gap-3 p-2.5">
                    <span className="flex size-8 flex-none items-center justify-center rounded-full bg-ink font-extrabold text-white">{num(i + 1, locale)}</span>
                    <div className="min-w-0">
                      <h2 className="text-base leading-snug">{s.t}</h2>
                      <p className="text-[0.85rem] leading-relaxed text-ink-2">{s.d}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <Fill>
                <Art photos={[stockPhotos["cnc-turning"], stockPhotos.measure]} label={t.ui.samplePhoto} />
              </Fill>
              </>
            ),
          },
          {
            id: "quality",
            label: t.ui.quality,
            content: (
              <>
              <div className="card flex flex-col gap-3 p-4 md:p-5">
                <h2 className="text-xl md:text-2xl">{t.home.qcTitle}</h2>
                <p className="text-ink-2">{t.home.qcLead}</p>
                <ul className="grid gap-2 md:grid-cols-2">
                  {t.home.qcTools.map((tool) => (
                    <li key={tool} className="flex items-center gap-2.5 rounded-lg bg-paper-2 px-3 py-2 font-bold">
                      <CheckIcon className="size-6 flex-none text-ok" />
                      {tool}
                    </li>
                  ))}
                </ul>
              </div>
              <Fill>
                <Art photos={[stockPhotos.measure, stockPhotos["wire-edm"]]} label={t.ui.samplePhoto} />
              </Fill>
              </>
            ),
          },
          {
            id: "why",
            label: t.ui.why,
            content: (
              <>
              <ul className="grid gap-2 md:grid-cols-2">
                {t.home.why.map((w) => (
                  <li key={w.t} className="card p-3 md:p-4">
                    <h2 className="text-base">{w.t}</h2>
                    <p className="text-[0.92rem] text-ink-2">{w.d}</p>
                  </li>
                ))}
              </ul>
              <Fill>
                <Art photos={[stockPhotos["special-machines"], stockPhotos["cnc-milling"]]} label={t.ui.samplePhoto} />
              </Fill>
              </>
            ),
          },
          {
            id: "faq",
            label: t.ui.faq,
            content: (
              <>
              <div className="space-y-2">
                <h2 className="sr-only">{t.home.faqTitle}</h2>
                {faqs.map((f) => (
                  <details key={f.q} name="faq" className="card group">
                    <summary className="flex min-h-13 cursor-pointer list-none items-center justify-between gap-4 px-4 py-2 font-bold [&::-webkit-details-marker]:hidden">
                      {f.q}
                      <span className="flex size-8 flex-none items-center justify-center rounded-full border-2 border-ink text-xl leading-none group-open:rotate-45">+</span>
                    </summary>
                    <p className="px-4 pb-4 text-ink-2">{f.a}</p>
                  </details>
                ))}
              </div>
              <Fill>
                <Art photos={[stockPhotos.hero, stockPhotos.measure]} label={t.ui.samplePhoto} />
              </Fill>
              </>
            ),
          },
        ]}
      />
      <JsonLd
        data={graph(
          webPageLd({ locale, path: "/about", name: t.nav.about, description: page.aboutBody ?? "", type: "AboutPage" }),
          breadcrumbLd(locale, "/about", crumbs),
          faqLd(faqs),
        )}
      />
    </Screen>
  );
}
