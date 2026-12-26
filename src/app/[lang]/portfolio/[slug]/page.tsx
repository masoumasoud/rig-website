import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { localePath, localeMeta, pick } from "@/i18n/config";
import { getI18n } from "@/i18n/dictionary";
import { getMedia, getProject, getProjects, getServices } from "@/lib/content";
import { absoluteUrl, pageMetadata } from "@/lib/seo";
import { breadcrumbLd, graph, ids, webPageLd } from "@/lib/structured-data";
import { JsonLd } from "@/components/json-ld";
import { Screen } from "@/components/app/screen";
import { Tabs } from "@/components/app/tabs";
import { Pager } from "@/components/app/pager";
import { Fill } from "@/components/app/fill";
import { Art } from "@/components/app/art";
import { stockPhotos } from "@/content/slides";

export async function generateStaticParams() {
  const projects = await getProjects();
  // Cache Components needs at least one entry; unknown slugs render on demand.
  return projects.length ? projects.map((p) => ({ slug: p.slug })) : [{ slug: "_" }];
}

export async function generateMetadata({ params }: PageProps<"/[lang]/portfolio/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const { locale, t } = await getI18n();
  const project = await getProject(slug);
  const text = project && pick(project.text, locale);
  if (!text) return {};
  return pageMetadata({
    locale,
    path: `/portfolio/${slug}`,
    title: text.metaTitle || `${text.title} | ${t.brand}`,
    description: text.metaDescription || text.summary,
    siteName: t.brand,
    ogKey: `p-${slug}`,
    type: "article",
  });
}

export default async function ProjectPage({ params }: PageProps<"/[lang]/portfolio/[slug]">) {
  const { slug } = await params;
  const { locale, t } = await getI18n();
  const project = await getProject(slug);
  const text = project && pick(project.text, locale);
  if (!project || !text) notFound();

  const [images, services] = await Promise.all([getMedia(project.imageIds), getServices()]);
  const ordered = project.imageIds.map((id) => images.find((m) => m.id === id)).filter((m) => m !== undefined);
  const related = services.filter((s) => project.serviceSlugs.includes(s.slug));
  const path = `/portfolio/${slug}`;
  const crumbs = [
    { name: t.common.breadcrumbHome, path: "/" },
    { name: t.nav.portfolio, path: "/portfolio" },
    { name: text.title, path },
  ];

  return (
    <Screen locale={locale} crumbs={crumbs} title={text.title}>
      <Tabs
        expand={ordered.length ? "columns" : undefined}
        columns="minmax(0, 1.6fr) minmax(0, 1fr)"
        label={t.ui.sections}
        tabs={[
          ...(ordered.length
            ? [
                {
                  id: "photos",
                  label: t.ui.photos,
                  content: (
                    <>
                      <Pager single className="" labels={t.ui} digits={locale === "fa" ? "fa" : "latin"}>
                        {ordered.map((m, i) => (
                          <div key={m.id} className="card relative min-h-52 flex-1 overflow-hidden !bg-ink">
                            <Image
                              src={`/media/${m.file}`}
                              alt={pick(m.alt, locale) ?? text.title}
                              fill
                              sizes="(min-width: 1024px) 65vw, 100vw"
                              loading={i === 0 ? "eager" : "lazy"}
                              className="object-contain"
                            />
                          </div>
                        ))}
                      </Pager>
                      {/* A tall window has room under the picture; on a desktop the details stand beside it. */}
                      <div className="card flex flex-col items-center gap-2 p-3 text-center wide:hidden [@media(max-height:699px)]:hidden">
                        <p className="line-clamp-3 text-ink-2">{text.summary}</p>
                        <Link href={`${localePath(locale, "/contact")}#quote`} className="btn btn-primary">
                          {t.common.requestQuote}
                        </Link>
                      </div>
                    </>
                  ),
                },
              ]
            : []),
          {
            id: "details",
            label: t.ui.details,
            content: (
              <>
              <div className="card p-4 md:p-5">
                <p className="lead mb-3">{text.summary}</p>
                <div className="prose-rig" dangerouslySetInnerHTML={{ __html: text.body }} />
                <dl className="grid grid-cols-2 gap-3 md:grid-cols-3">
                  {text.material ? (
                    <div>
                      <dt className="text-ink-2">{t.portfolio.material}</dt>
                      <dd className="text-lg font-bold">{text.material}</dd>
                    </div>
                  ) : null}
                  {text.industry ? (
                    <div>
                      <dt className="text-ink-2">{t.portfolio.industry}</dt>
                      <dd className="text-lg font-bold">{text.industry}</dd>
                    </div>
                  ) : null}
                  {related.length > 0 && (
                    <div>
                      <dt className="text-ink-2">{t.nav.services}</dt>
                      <dd className="mt-1 flex flex-wrap gap-2">
                        {related.map((s) => (
                          <Link key={s.slug} href={localePath(locale, `/services/${s.slug}`)} className="link">
                            {pick(s.text, locale)?.title}
                          </Link>
                        ))}
                      </dd>
                    </div>
                  )}
                </dl>
              </div>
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
          webPageLd({ locale, path, name: text.title, description: text.summary }),
          breadcrumbLd(locale, path, crumbs),
          {
            "@type": "CreativeWork",
            name: text.title,
            description: text.summary,
            inLanguage: localeMeta[locale].hreflang,
            creator: { "@id": ids.org },
            image: ordered.map((m) => absoluteUrl(`/media/${m.file}`)),
          },
        )}
      />
    </Screen>
  );
}
