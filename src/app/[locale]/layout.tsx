import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { SiteFooter } from "@/components/SiteFooter";
import { SmoothScroll } from "@/components/SmoothScroll";
import { StickySiteHeader } from "@/components/StickySiteHeader";
import { isLocale, locales, type Locale } from "@/content";
import { organizationJsonLd } from "@/lib/seo";

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: LayoutProps<"/[locale]">) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw as Locale;

  return (
    <div className="flex min-h-full flex-col bg-surface">
      <JsonLd data={organizationJsonLd(locale)} />
      <SmoothScroll header={<StickySiteHeader />}>
        <main className="flex-1">{children}</main>
        <SiteFooter locale={locale} />
      </SmoothScroll>
    </div>
  );
}
