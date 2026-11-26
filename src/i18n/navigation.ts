import { createNavigation } from "next-intl/navigation";
import { routing } from "./routing";

// Locale-aware Link / router / pathname: paths are written without the locale prefix ("/projects/vessel")
// and the current locale is added automatically.
export const { Link, redirect, usePathname, useRouter, getPathname } = createNavigation(routing);
