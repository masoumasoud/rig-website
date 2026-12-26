import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { localePath, num, pick } from "@/i18n/config";
import { getI18n } from "@/i18n/dictionary";
import { currentYear, getMedia, getPage, getServices, getSettings } from "@/lib/content";
import { telHref, whatsappHref } from "@/lib/contact-links";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbLd, graph, serviceListLd, webPageLd } from "@/lib/structured-data";
import { JsonLd } from "@/components/json-ld";
import { stockPhotos, type StockPhoto } from "@/content/slides";
import { Slider } from "@/components/home/slider";
import { RowLink } from "@/components/app/row-link";
import { Fill } from "@/components/app/fill";
import { PhotoCredit } from "@/components/app/sample-photo";
import { ArrowIcon, FileIcon, InfoIcon, MachineIcon, PhoneIcon, WhatsappIcon, WrenchIcon } from "@/components/icons";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getI18n();
  const page = pick(await getPage("home"), locale) ?? {};
  return pageMetadata({
    locale,
    path: "/",
    title: page.metaTitle ?? t.brand,
    description: page.metaDescription ?? "",
    siteName: t.brand,
  });
}

/** Services that always have a slide; services given a photo in the panel come before them. */
const featured = ["cnc-milling", "cnc-turning", "wire-edm", "special-machines"] as const;

type Slide = {
  title: string;
  lead: string;
  href: string;
  action: string;
  photo: StockPhoto | { src: string; alt: string };
};

export default async function HomePage() {
  const { locale, t } = await getI18n();
  const [pageData, services, settings, year] = await Promise.all([getPage("home"), getServices(), getSettings(), currentYear()]);
  const page = pick(pageData, locale) ?? {};

  const shown = [
    ...services.filter((s) => s.imageId != null),
    ...services.filter((s) => s.imageId == null && (featured as readonly string[]).includes(s.slug)),
  ].slice(0, 5);
  const media = await getMedia(shown.map((s) => s.imageId).filter((id): id is number => id != null));
  const quote = `${localePath(locale, "/contact")}#quote`;

  const slides: Slide[] = [
    { title: page.heroTitle, lead: page.heroLead, photo: stockPhotos.hero, href: quote, action: t.common.requestQuote },
    ...shown.map((s) => {
      const text = pick(s.text, locale);
      const m = media.find((x) => x.id === s.imageId);
      return {
        title: text?.title ?? "",
        lead: text?.summary ?? "",
        photo: m
          ? { src: `/media/${m.file}`, alt: pick(m.alt, locale) ?? text?.title ?? "" }
          : (stockPhotos[s.slug as keyof typeof stockPhotos] ?? stockPhotos.hero),
        href: localePath(locale, `/services/${s.slug}`),
        action: t.common.learnMore,
      };
    }),
    { title: page.ctaTitle, lead: page.ctaLead, photo: stockPhotos.measure, href: quote, action: t.common.requestQuote },
  ];

  const stats = [
    { value: num(year - settings.company.foundingYear, locale), label: t.home.statsYears },
    { value: `${num("0.01", locale)} ${t.common.mm}`, label: t.home.statsPrecision },
    { value: t.home.statsMinOrderValue, label: t.home.statsMinOrder },
  ];

  const tiles = [
    { href: "/services", label: t.nav.services, sub: t.ui.tileServices, Icon: WrenchIcon },
    { href: "/equipment", label: t.nav.equipment, sub: t.ui.tileEquipment, Icon: MachineIcon },
    { href: "/portfolio", label: t.nav.portfolio, sub: t.ui.tilePortfolio, Icon: FileIcon },
    { href: "/about", label: t.nav.about, sub: t.ui.tileAbout, Icon: InfoIcon },
  ];

  const cards = featured.flatMap((slug) => {
    const service = services.find((s) => s.slug === slug);
    const text = service && pick(service.text, locale);
    return text ? [{ slug, title: text.title, photo: stockPhotos[slug] }] : [];
  });

  return (
    <div className="screen">
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
        {/* A wide picture banner, always landscape; on desktop it takes the height left over. */}
        <div className="w-full flex-none [html.js_&]:aspect-[4/3] [html.js_&]:max-h-[44dvh] sm:[html.js_&]:aspect-video sm:[html.js_&]:max-h-[52dvh] wide:[html.js_&]:aspect-auto wide:[html.js_&]:max-h-[52vw] wide:[html.js_&]:min-h-[18rem] wide:[html.js_&]:flex-[1000_1_0%]">
          <Slider labels={{ slider: t.ui.slider, prev: t.ui.prev, next: t.ui.next, pause: t.ui.pause, play: t.ui.play }}>
            {slides.map((s, i) => {
              const Title = i === 0 ? "h1" : "h2";
              const stock = "image" in s.photo ? s.photo : null;
              return (
                <div key={i} className="relative size-full text-white">
                  <Image
                    src={"image" in s.photo ? s.photo.image : s.photo.src}
                    alt={"image" in s.photo ? "" : s.photo.alt}
                    fill
                    sizes="100vw"
                    loading={i === 0 ? "eager" : "lazy"}
                    fetchPriority={i === 0 ? "high" : "auto"}
                    className="object-cover"
                    style={stock ? { objectPosition: stock.focus } : undefined}
                  />
                  <div className="absolute inset-0 bg-linear-to-t from-black/90 via-black/45 to-transparent lg:ltr:bg-linear-to-r lg:rtl:bg-linear-to-l" />
                  {stock && (
                    <a
                      href={stock.source}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="absolute top-3 left-1/2 z-10 w-max max-w-[calc(100%-8rem)] -translate-x-1/2 rounded bg-black/55 px-2 py-0.5 text-center text-[0.65rem] leading-tight text-white/90 lg:end-3 lg:left-auto lg:translate-x-0 lg:rtl:right-auto"
                    >
                      {t.ui.samplePhoto} · <bdi dir="ltr">{stock.author} · {stock.license}</bdi>
                    </a>
                  )}
                  <div className="relative flex h-full flex-col justify-end px-4 pb-14 text-center lg:mx-auto lg:w-full lg:max-w-(--wrap) lg:justify-center lg:px-20 lg:text-start xl:px-6">
                    <div className="flex flex-col items-center gap-2 lg:max-w-[34rem] lg:items-start lg:gap-4">
                      {i === 0 && <p className="eyebrow !text-white max-lg:hidden">{t.home.eyebrow}</p>}
                      <Title className="text-[clamp(1.3rem,0.6rem+2.4vw,2.8rem)] leading-tight text-white drop-shadow-lg">{s.title}</Title>
                      <p className="line-clamp-3 text-lg text-white/90 drop-shadow max-lg:hidden [@media(max-height:700px)]:hidden">{s.lead}</p>
                      <div className="flex flex-wrap justify-center gap-2 lg:justify-start">
                        <Link href={s.href} className="btn btn-primary !min-h-12">
                          {s.action}
                          <ArrowIcon />
                        </Link>
                        {i === 0 && (
                          <a href={telHref(settings.company.phone)} className="btn !min-h-12 border-2 border-white text-white hover:bg-white/15 max-lg:!hidden" data-track="click_call">
                            <PhoneIcon />
                            {t.common.call}
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </Slider>
        </div>

        <div className="wrap flex w-full flex-[1_0_auto] flex-col gap-2.5 py-2.5">
          <ul className="grid grid-cols-2 gap-2 wide:grid-cols-4">
            {tiles.map(({ href, label, sub, Icon }) => (
              <li key={href}>
                <RowLink href={localePath(locale, href)} title={label} sub={sub} subClass="max-lg:hidden" arrowClass="max-[25rem]:hidden" icon={<Icon className="size-6" />} />
              </li>
            ))}
          </ul>
          <div className="grid grid-cols-2 gap-2 lg:hidden">
            <a href={telHref(settings.company.phone)} className="btn btn-dark" data-track="click_call">
              <PhoneIcon />
              {t.common.call}
            </a>
            <a href={whatsappHref(settings.social.whatsapp)} target="_blank" rel="noopener" className="btn btn-whatsapp" data-track="click_whatsapp">
              <WhatsappIcon />
              {t.common.whatsapp}
            </a>
          </div>
          <dl className="grid grid-cols-3 gap-2 text-center lg:hidden [@media(max-height:780px)]:hidden">
            {stats.map((s) => (
              <div key={s.label} className="card flex min-w-0 flex-col-reverse justify-center break-words hyphens-auto px-1 py-1.5">
                <dt className="text-xs leading-normal text-ink-2">{s.label}</dt>
                <dd className="text-base font-extrabold">{s.value}</dd>
              </div>
            ))}
          </dl>
          <Fill>
            <ul className="cards">
              {cards.map((c) => (
                <li key={c.slug} className="relative overflow-hidden rounded-[var(--radius)] bg-ink">
                  <Image src={c.photo.image} alt="" fill sizes="(min-width: 1024px) 25vw, 50vw" className="object-cover" style={{ objectPosition: c.photo.focus }} />
                  <PhotoCredit photo={c.photo} label={t.ui.samplePhoto} compact />
                  <Link
                    href={localePath(locale, `/services/${c.slug}`)}
                    className="absolute inset-0 flex items-end justify-center bg-linear-to-t from-black/85 to-transparent to-60% p-2 text-center font-extrabold text-white"
                  >
                    <span className="min-w-0 break-words hyphens-auto">{c.title}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </Fill>
        </div>
      </div>
      <JsonLd
        data={graph(
          webPageLd({ locale, path: "/", name: page.metaTitle ?? t.brand, description: page.metaDescription ?? "" }),
          breadcrumbLd(locale, "/", [{ name: t.common.breadcrumbHome, path: "/" }]),
          serviceListLd(services, locale),
        )}
      />
    </div>
  );
}
