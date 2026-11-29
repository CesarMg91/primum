// Documentation pages (methodology, failure modes) — shared constants and SEO helpers.
//
// URL CONVENTION (documented once, here):
//   * Spanish is the primary language and lives at the root:  /metodologia, /modos-de-falla/<modo>
//   * English lives under /en/ with translated slugs:         /en/methodology, /en/failure-modes/<mode>
//   * Each page declares canonical = its own URL and hreflang alternates es / en / x-default,
//     where x-default points to the Spanish version (Primum is a Spanish-language benchmark).
//   * The home page (/) is a single URL with a client-side EN/ES toggle; it is not part of the
//     alternates graph.
//   * Slugs are translated, so adding a language means adding a column to PAGES and to the
//     `slug` field of every entry in modes.ts. The sitemap is generated from the same tables.
import type { Metadata } from "next";
import { SITE_URL, SITE_NAME } from "../seo";

export type Lang = "es" | "en";
export const LANGS: Lang[] = ["es", "en"];

export const REPO_URL = "https://github.com/CesarMg91/primum";
// Repository default branch is `master`.
export const REPO_BLOB = `${REPO_URL}/blob/master`;
export const DOC_DATE = "2026-11-29"; // last editorial revision of the documentation pages

export const PAGES = {
  methodology: { es: "/metodologia", en: "/en/methodology" },
  modes: { es: "/modos-de-falla", en: "/en/failure-modes" },
} as const;

export const OG_LOCALE: Record<Lang, string> = { es: "es_MX", en: "en_US" };
export const HTML_LANG: Record<Lang, string> = { es: "es-MX", en: "en" };

export const abs = (path: string) => (path === "/" ? SITE_URL : `${SITE_URL}${path}`);

export type PathPair = { es: string; en: string };

export function alternatesFor(paths: PathPair, lang: Lang): NonNullable<Metadata["alternates"]> {
  return {
    canonical: abs(paths[lang]),
    languages: { es: abs(paths.es), en: abs(paths.en), "x-default": abs(paths.es) },
  };
}

export function pageMetadata(args: {
  lang: Lang;
  paths: PathPair;
  title: string; // full <title>, 30–65 characters (rendered as-is, no template suffix)
  description: string; // 70–165 characters
}): Metadata {
  const { lang, paths, title, description } = args;
  const other: Lang = lang === "es" ? "en" : "es";
  return {
    title: { absolute: title },
    description,
    alternates: alternatesFor(paths, lang),
    openGraph: {
      type: "article",
      siteName: SITE_NAME,
      url: abs(paths[lang]),
      title,
      description,
      locale: OG_LOCALE[lang],
      alternateLocale: [OG_LOCALE[other]],
      // Un openGraph propio reemplaza al del layout y pierde app/opengraph-image.png: se repite aquí.
      images: [{ url: abs("/opengraph-image.png"), width: 1200, height: 630, alt: title }],
    },
    twitter: { card: "summary_large_image", title, description, images: [abs("/opengraph-image.png")] },
  };
}

export const publisherLd = { "@type": "Organization", name: "Méndez Labs" };
export const authorLd = { "@type": "Person", name: "César Méndez García", jobTitle: "Cirujano general" };
