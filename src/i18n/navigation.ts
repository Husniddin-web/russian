import { createNavigation } from "next-intl/navigation";
import { routing } from "./routing";

/** Til prefiksini (/uz, /ru) o'zi qo'shadigan Link, redirect va hook'lar. */
export const { Link, redirect, usePathname, useRouter, getPathname } = createNavigation(routing);
