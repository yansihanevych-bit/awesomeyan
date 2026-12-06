import type { Lang } from "@/content/types";
import { meta } from "@/lib/seo";
import LegalPage from "@/components/LegalPage";

/** Kept for the existing /policies URL */
type P = { params: Promise<{ lang: Lang }> };
export async function generateMetadata({ params }: P) {
  const { lang } = await params;
  return meta(lang, "policies", lang === "uk" ? "Політики" : "Policies", lang === "uk" ? "Політика конфіденційності, умови надання послуг та політика cookies." : "Privacy, Terms of Service, and Cookies Policy.");
}
export default async function Page({ params }: P) {
  const { lang } = await params;
  const t = lang === "uk" ? "Політики" : "Policies";
  return <LegalPage lang={lang} keys={["privacy", "terms", "cookies"]} title={t} crumb={t} />;
}
