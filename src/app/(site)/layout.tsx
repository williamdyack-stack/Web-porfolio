import { Landing } from "@/components/landing/Landing";
import { ProjectPanel } from "@/components/project/ProjectPanel";

/**
 * The landing page stays mounted underneath every overlay (project panel, About, gallery),
 * as the brief requires ("tracing paper" overlays over the landing).
 */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {/* Keyboard users can jump straight to the project index; invisible until focused. */}
      <a
        href="#projects"
        className="text-serifs sr-only focus:not-sr-only focus:fixed focus:left-0 focus:top-0 focus:z-50 focus:bg-paper focus:p-4"
      >
        Skip to projects
      </a>
      <Landing />
      <ProjectPanel />
      {children}
    </>
  );
}
