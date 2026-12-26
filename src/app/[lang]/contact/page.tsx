import type { Metadata } from "next";
import { pick } from "@/i18n/config";
import { getI18n } from "@/i18n/dictionary";
import { getPage, getServices, getSettings } from "@/lib/content";
import { messengerLinks, telHref, whatsappHref } from "@/lib/contact-links";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbLd, graph, webPageLd } from "@/lib/structured-data";
import { JsonLd } from "@/components/json-ld";
import { Screen } from "@/components/app/screen";
import { Tabs } from "@/components/app/tabs";
import { Fill } from "@/components/app/fill";
import { Art } from "@/components/app/art";
import { stockPhotos } from "@/content/slides";
import { QuoteForm } from "@/components/quote-form";
import { ClockIcon, MailIcon, PhoneIcon, PinIcon, WhatsappIcon } from "@/components/icons";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getI18n();
  const page = pick(await getPage("contact"), locale) ?? {};
  return pageMetadata({
    locale,
    path: "/contact",
    title: page.metaTitle ?? t.contact.title,
    description: page.metaDescription ?? t.contact.lead,
    siteName: t.brand,
    ogKey: "contact",
  });
}

export default async function ContactPage() {
  const { locale, t } = await getI18n();
  const [settings, services, pageData] = await Promise.all([getSettings(), getServices(), getPage("contact")]);
  const page = pick(pageData, locale) ?? {};
  const c = settings.company;
  const { lat, lng } = c.geo;
  const messengers = messengerLinks(settings.social).filter((m) => m.key !== "whatsapp");
  const crumbs = [
    { name: t.common.breadcrumbHome, path: "/" },
    { name: t.nav.contact, path: "/contact" },
  ];
  const maps = [
    { label: "Google Maps", href: c.mapUrl || `https://www.google.com/maps/search/?api=1&query=${lat},${lng}` },
    { label: "نشان · Neshan", href: `https://neshan.org/maps/@${lat},${lng},16z` },
    { label: "بلد · Balad", href: `https://balad.ir/location?latitude=${lat}&longitude=${lng}&zoom=16` },
  ];

  return (
    <Screen locale={locale} crumbs={crumbs} title={t.contact.title}>
      <Tabs
        expand="columns"
        label={t.ui.sections}
        tabs={[
          {
            id: "direct",
            label: t.ui.direct,
            content: (
              <>
              <div className="card flex flex-col gap-3 p-3 md:p-5">
                <h2 className="text-lg">{t.contact.directTitle}</h2>
                <div className="grid gap-2 sm:grid-cols-2 wide:grid-cols-1">
                  <a href={telHref(c.phone)} className="btn btn-dark" data-track="click_call">
                    <PhoneIcon />
                    <span>{t.common.phone}:</span>
                    <span className="ltr">{c.phoneDisplay}</span>
                  </a>
                  <a href={telHref(c.mobile)} className="btn btn-outline" data-track="click_call">
                    <PhoneIcon />
                    <span>{t.common.mobile}:</span>
                    <span className="ltr">{c.mobileDisplay}</span>
                  </a>
                  <a href={whatsappHref(settings.social.whatsapp)} target="_blank" rel="noopener" className="btn btn-whatsapp" data-track="click_whatsapp">
                    <WhatsappIcon />
                    {t.common.whatsapp}
                  </a>
                  <a href={`mailto:${c.email}`} className="btn btn-outline">
                    <MailIcon />
                    <span className="ltr min-w-0 break-all">{c.email}</span>
                  </a>
                  {messengers.map((m) => (
                    <a key={m.key} href={m.href} target="_blank" rel="noopener" className="btn btn-outline">
                      {m.label}
                    </a>
                  ))}
                </div>
                <p className="flex items-center gap-2 text-sm text-ink-2">
                  <ClockIcon className="size-5 flex-none" />
                  {t.common.hours}: {t.footer.hoursValue}
                </p>
              </div>
              <Fill>
                <Art photos={[stockPhotos.measure, stockPhotos.hero]} label={t.ui.samplePhoto} />
              </Fill>
              </>
            ),
          },
          {
            id: "quote",
            label: t.ui.form,
            content: (
              <>
                <h2 className="tabs-heading text-lg">{t.ui.form}</h2>
                <QuoteForm
                  locale={locale}
                  t={t.form}
                  services={services.map((s) => ({ slug: s.slug, title: pick(s.text, locale)?.title ?? s.slug }))}
                />
                <Fill>
                  <Art photos={[stockPhotos["cnc-milling"], stockPhotos["wire-edm"]]} label={t.ui.samplePhoto} />
                </Fill>
              </>
            ),
          },
          {
            id: "map",
            label: t.ui.map,
            content: (
              <>
                <div className="card flex flex-col overflow-hidden wide:flex-1">
                  <div className="blueprint flex h-28 flex-none items-center justify-center md:h-40 wide:h-auto wide:min-h-24 wide:flex-1">
                    <PinIcon className="size-12 text-accent" />
                  </div>
                  <div className="flex-none p-3 md:p-4">
                    <h2 className="text-lg">{t.contact.mapTitle}</h2>
                    <p className="mt-1 text-ink-2">{pick(c.address, locale)}</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {maps.map((m) => (
                        <a key={m.label} href={m.href} target="_blank" rel="noopener" className="btn btn-outline !px-3">
                          {m.label}
                        </a>
                      ))}
                    </div>
                  </div>
                </div>
                <Fill className="wide:hidden">
                  <Art photos={[stockPhotos["special-machines"], stockPhotos["cnc-turning"]]} label={t.ui.samplePhoto} />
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
            path: "/contact",
            name: page.metaTitle ?? t.contact.title,
            description: page.metaDescription ?? t.contact.lead,
            type: "ContactPage",
          }),
          breadcrumbLd(locale, "/contact", crumbs),
        )}
      />
    </Screen>
  );
}
