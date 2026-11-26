import type { Metadata, Viewport } from "next";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { locale as rootLocale } from "next/root-params";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import Script from "next/script";
import { InlineScript } from "@/components/site/InlineScript";
import { Loader, LOADER_SCRIPT } from "@/components/site/Loader";
import { routing } from "@/i18n/routing";
import { metadataBase, SITE_NAME } from "@/lib/metadata";
import "../globals.css";

// Site-wide defaults; each page adds its own title, alternates and share preview (src/lib/metadata.ts).
export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("ui");
  return {
    metadataBase,
    title: { default: SITE_NAME, template: `%s — ${SITE_NAME}` },
    description: t("aboutTagline"),
    applicationName: SITE_NAME,
    authors: [{ name: SITE_NAME }],
  };
}

// Browser UI matches the white page; the site is light-only.
export const viewport: Viewport = {
  themeColor: "#ffffff",
  colorScheme: "light",
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

// Adobe Fonts JS kit ppg2ylf (Japanese, dynamic subset) — ja pages only. Corrected loader from the brief.
const JA_KIT = `(function(d){var config={kitId:'ppg2ylf',scriptTimeout:3000,async:true},h=d.documentElement,t=setTimeout(function(){h.className=h.className.replace(/\\bwf-loading\\b/g,"")+" wf-inactive";},config.scriptTimeout),tk=d.createElement("script"),f=false,s=d.getElementsByTagName("script")[0],a;h.className+=" wf-loading";tk.src='https://use.typekit.net/'+config.kitId+'.js';tk.async=true;tk.onload=tk.onreadystatechange=function(){a=this.readyState;if(f||a&&a!="complete"&&a!="loaded")return;f=true;clearTimeout(t);try{Typekit.load(config)}catch(e){}};s.parentNode.insertBefore(tk,s)})(document);`;

export default async function LocaleLayout({ children }: LayoutProps<"/[locale]">) {
  const locale = await rootLocale();
  if (!hasLocale(routing.locales, locale)) notFound();

  return (
    // suppressHydrationWarning: LOADER_SCRIPT may add the `no-loader` class to <html> before React hydrates.
    <html lang={locale} suppressHydrationWarning>
      <head>
        {/* Adobe Fonts kit bne1rsi: Neue Haas Unica + Times New Roman */}
        <link rel="preconnect" href="https://use.typekit.net" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://p.typekit.net" crossOrigin="anonymous" />
        <link rel="stylesheet" href="https://use.typekit.net/bne1rsi.css" />
        {/* Before first paint: skip the loader if it already played in this tab or with reduced motion. */}
        <InlineScript html={LOADER_SCRIPT} />
      </head>
      <body>
        <Loader />
        <NextIntlClientProvider>{children}</NextIntlClientProvider>
        {locale === "ja" && (
          <Script id="adobe-fonts-ja" strategy="afterInteractive">
            {JA_KIT}
          </Script>
        )}
      </body>
    </html>
  );
}
