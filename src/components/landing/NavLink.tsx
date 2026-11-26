import type { ButtonHTMLAttributes } from "react";

/**
 * Left-column / menu link (Components: NavLink). Colour change only — no lift.
 * grey (muted) → black (ink) on hover → blue (active) on press / when `active`.
 */
export function NavLink({
  active = false,
  className = "",
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { active?: boolean }) {
  return (
    <button
      type="button"
      className={`text-serifs link-states cursor-pointer text-left ${active ? "text-active" : "text-muted"} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
