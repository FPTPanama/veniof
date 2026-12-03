import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import localFont from "next/font/local";
import { isLocale } from "@/content";
import { SITE_NAME, SITE_NAME_FULL, SITE_URL } from "@/lib/seo";
import "./globals.css";

/** Self-hosted (was next/font/google) so Netlify builds never depend on fonts.googleapis.com. */
const gelasio = localFont({
  src: [
    {
      path: "../fonts/Gelasio-Variable.ttf",
      weight: "400 600",
      style: "normal",
    },
    {
      path: "../fonts/Gelasio-Italic-Variable.ttf",
      weight: "400 600",
      style: "italic",
    },
  ],
  variable: "--font-gelasio",
  display: "swap",
});

const barlow = localFont({
  src: [
    { path: "../fonts/Barlow-Thin.ttf", weight: "100", style: "normal" },
    { path: "../fonts/Barlow-Light.ttf", weight: "300", style: "normal" },
    { path: "../fonts/Barlow-LightItalic.ttf", weight: "300", style: "italic" },
    { path: "../fonts/Barlow-Medium.ttf", weight: "500", style: "normal" },
    { path: "../fonts/Barlow-Black.ttf", weight: "900", style: "normal" },
  ],
  variable: "--font-barlow",
  display: "swap",
});

const dm = localFont({
  src: [
    { path: "../fonts/dm-regular.ttf", weight: "400", style: "normal" },
    { path: "../fonts/dm-italic.ttf", weight: "400", style: "italic" },
  ],
  variable: "--font-dm-family",
  display: "swap",
});

const libre = localFont({
  src: [
    {
      path: "../fonts/LibreFranklin-Variable.ttf",
      weight: "400 700",
      style: "normal",
    },
  ],
  variable: "--font-libre",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_NAME_FULL,
    template: `%s · ${SITE_NAME}`,
  },
  description:
    "VIOF is a US-managed investment fund. We partner with proven operators and Venezuelan institutions to rehabilitate essential industrial and infrastructure assets.",
  applicationName: SITE_NAME,
  robots: { index: true, follow: true },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    images: [
      {
        url: "/share.png",
        width: 1200,
        height: 630,
        alt: SITE_NAME_FULL,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    images: ["/share.png"],
  },
  icons: {
    icon: [{ url: "/favicon.svg", type: "image/svg+xml" }],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#eef0f3",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const headerList = await headers();
  const rawLocale = headerList.get("x-locale") ?? "en";
  const lang = isLocale(rawLocale) ? rawLocale : "en";

  return (
    <html
      lang={lang}
      className={`${gelasio.variable} ${barlow.variable} ${dm.variable} ${libre.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-sans">{children}</body>
    </html>
  );
}
