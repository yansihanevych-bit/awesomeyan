"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { stripLang } from "@/lib/i18n";

/** Hides the footer CTA on pages that already end with the full lead form (home, contact) */
export default function FooterCta({ children }: { children: ReactNode }) {
  const p = stripLang(usePathname() || "/");
  if (p === "" || p === "contact") return null;
  return <>{children}</>;
}
