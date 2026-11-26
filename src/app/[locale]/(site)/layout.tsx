import { getTranslations } from "next-intl/server";
import { Landing } from "@/components/landing/Landing";
import { ProjectPanel } from "@/components/project/ProjectPanel";
import { AboutOverlay } from "@/components/site/AboutOverlay";
import { EmailFlash } from "@/components/site/EmailFlash";
import { LanguagePicker } from "@/components/site/LanguagePicker";
import { MobileSite } from "@/components/mobile/MobileSite";
import { Responsive } from "@/components/site/Responsive";
import { SiteUIProvider } from "@/components/site/SiteUI";

/**
 * The landing page stays mounted underneath every overlay (project panel, About, gallery),
 * as the brief requires ("tracing paper" overlays over the landing).
 */
export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const t = await getTranslations("ui");
  return (
    <SiteUIProvider>
      {/* Keyboard users can jump straight to the project index; invisible until focused. */}
      <a
        href="#projects"
        className="text-serifs sr-only focus:not-sr-only focus:fixed focus:left-0 focus:top-0 focus:z-50 focus:bg-paper focus:p-4"
      >
        {t("skipToProjects")}
      </a>
      {/* Desktop/tablet (≥ 834px) vs mobile (< 834px: centred 393pt column). */}
      <Responsive
        desktop={
          <>
            <Landing />
            <ProjectPanel />
            <AboutOverlay />
          </>
        }
        mobile={<MobileSite />}
      />
      <LanguagePicker />
      <EmailFlash />
      {children}
    </SiteUIProvider>
  );
}
