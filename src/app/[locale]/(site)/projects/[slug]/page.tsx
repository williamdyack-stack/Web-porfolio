import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getProject, indexLine, projects } from "@/content/projects";

// The panel itself is rendered by (site)/layout.tsx (ProjectPanel follows the URL) so it can animate
// opening, switching and closing over the persistent landing. This route provides the URL, title and 404.

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[locale]/projects/[slug]">): Promise<Metadata> {
  const project = getProject((await params).slug);
  return project ? { title: `${indexLine(project)} — William Wallace Dyack` } : {};
}

// Params are read inside <Suspense> so navigating between projects stays instant (Cache Components).
export default function ProjectPage({ params }: PageProps<"/[locale]/projects/[slug]">) {
  return (
    <Suspense fallback={null}>
      <KnownProject params={params} />
    </Suspense>
  );
}

async function KnownProject({ params }: { params: PageProps<"/[locale]/projects/[slug]">["params"] }) {
  if (!getProject((await params).slug)) notFound();
  return null;
}
