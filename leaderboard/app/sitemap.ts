import type { MetadataRoute } from "next";
import { SITE_URL } from "./seo";
import { MODES } from "./_content/modes";
import { PAGES, DOC_DATE, abs, type PathPair } from "./_content/site";

// Every documentation page exists in Spanish and English; each sitemap entry lists both
// versions as hreflang alternates (x-default = Spanish), matching the <link rel="alternate"> tags.
function pair(paths: PathPair, priority: number): MetadataRoute.Sitemap {
  const languages = { es: abs(paths.es), en: abs(paths.en), "x-default": abs(paths.es) };
  return (["es", "en"] as const).map((lang) => ({
    url: abs(paths[lang]),
    lastModified: DOC_DATE,
    changeFrequency: "monthly" as const,
    priority,
    alternates: { languages },
  }));
}

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: SITE_URL,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1,
    },
    ...pair(PAGES.methodology, 0.8),
    ...pair(PAGES.modes, 0.8),
    ...MODES.flatMap((m) =>
      pair({ es: `${PAGES.modes.es}/${m.slug.es}`, en: `${PAGES.modes.en}/${m.slug.en}` }, 0.6)
    ),
  ];
}
