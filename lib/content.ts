import { services } from "@/content/services";
import { industries } from "@/content/industries";
import type { Entry, Lang } from "@/content/types";

export const allEntries: Entry[] = [...services, ...industries];

export function getEntry(path: string): Entry | undefined {
  return allEntries.find((e) => e.path === path);
}

export const byGroup = (g: Entry["group"]) => allEntries.filter((e) => e.group === g);

export function siblings(entry: Entry): Entry[] {
  return allEntries.filter((e) => e.group === entry.group && e.path !== entry.path);
}

/** Detail pages that do NOT live under /services or /industries (dev + websites groups) */
export const rootDetailPaths = allEntries
  .filter((e) => !e.path.startsWith("services/") && !e.path.startsWith("industries/"))
  .map((e) => e.path);

export function title(e: Entry, lang: Lang) {
  return e.data[lang].t;
}
