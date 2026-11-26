import { Clock } from "./Clock";
import { NavLink } from "./NavLink";
import { ProjectIndex } from "./ProjectIndex";

/**
 * Desktop landing — DESKTOP / LANDING (92:2).
 * 5 × 5 page grid; left column fixed; name on row 2 of column 2; project index from the ABOUT line.
 * Nav actions (About, EMAIL copy, language, gallery) are wired in step 5.
 */
export function Landing() {
  return (
    <main className="landing-root page-grid relative">
      {/* Row 2: clock (col 1) and name (col 2), both on the banner line */}
      <div className="flex items-start" style={{ gridColumn: 1, gridRow: 2 }}>
        <Clock />
      </div>
      <h1 className="text-serifs whitespace-nowrap" style={{ gridColumn: 2, gridRow: 2 }} translate="no">
        WILLIAM_WALLACE_DYACK
      </h1>

      {/* Left column: ABOUT (row 3), EMAIL (row 4), ENGLISH top / GALLERY bottom of row 5 */}
      <div className="flex items-start" style={{ gridColumn: 1, gridRow: 3 }}>
        <NavLink>ABOUT</NavLink>
      </div>
      <div className="flex items-start" style={{ gridColumn: 1, gridRow: 4 }}>
        <NavLink>EMAIL</NavLink>
      </div>
      <div className="flex flex-col items-start justify-between" style={{ gridColumn: 1, gridRow: 5 }}>
        <NavLink>ENGLISH</NavLink>
        <NavLink>GALLERY</NavLink>
      </div>

      {/* Column 2 index (rows 3–4) + hover preview (cols 4–5, ABOUT row) */}
      <ProjectIndex />
    </main>
  );
}
