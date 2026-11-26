import { NameButton } from "@/components/site/NameButton";
import { Clock } from "./Clock";
import { LeftNav } from "./LeftNav";
import { ProjectIndex } from "./ProjectIndex";

/**
 * Desktop landing — DESKTOP / LANDING (92:2).
 * 5 × 5 page grid; left column fixed; name on row 2 of column 2; project index from the ABOUT line.
 */
export function Landing() {
  return (
    <main className="landing-root page-grid relative">
      {/* Row 2: clock (col 1) and name (col 2), both on the banner line */}
      <div className="flex items-start" style={{ gridColumn: 1, gridRow: 2 }}>
        <Clock />
      </div>
      <h1 className="flex items-start" style={{ gridColumn: 2, gridRow: 2 }}>
        <NameButton className="text-ink" />
      </h1>

      {/* Left column: ABOUT (row 3), EMAIL (row 4), ENGLISH top / GALLERY ⇄ LIST bottom of row 5 */}
      <LeftNav />

      {/* Column 2: project index ⇄ gallery grid (behind the barrier) + hover preview (cols 4–5, ABOUT row) */}
      <ProjectIndex />
    </main>
  );
}
