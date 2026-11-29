// Page components + metadata builders shared by the es/en route files.
// Route files (app/metodologia, app/en/methodology, app/modos-de-falla, app/en/failure-modes, …)
// only call into this module so both languages stay in lockstep.
import Link from "next/link";
import type { Metadata } from "next";
import { SITE_URL } from "../seo";
import { DocShell, type Section } from "./DocShell";
import { METHODOLOGY } from "./methodology";
import { MODES, MODE_TOTAL, MODE_TEST, MODE_TRAIN, modeBySlug, type Mode } from "./modes";
import {
  PAGES, REPO_URL, REPO_BLOB, DOC_DATE, HTML_LANG, abs, pageMetadata, authorLd, publisherLd,
  type Lang, type PathPair,
} from "./site";

const pct = (k: number, n: number) => `${((k / n) * 100).toFixed(1)}${"%"}`;

const modePaths = (m: Mode): PathPair => ({
  es: `${PAGES.modes.es}/${m.slug.es}`,
  en: `${PAGES.modes.en}/${m.slug.en}`,
});

// ---------------------------------------------------------------- JSON-LD
const crumbLd = (items: { name: string; path: string }[]) => ({
  "@type": "BreadcrumbList",
  itemListElement: items.map((it, i) => ({
    "@type": "ListItem",
    position: i + 1,
    name: it.name,
    item: abs(it.path),
  })),
});

function articleLd(args: { lang: Lang; paths: PathPair; headline: string; description: string; about?: object[] }) {
  const { lang, paths, headline, description, about } = args;
  return {
    "@type": "TechArticle",
    "@id": `${abs(paths[lang])}#article`,
    headline,
    description,
    url: abs(paths[lang]),
    mainEntityOfPage: abs(paths[lang]),
    inLanguage: HTML_LANG[lang],
    datePublished: DOC_DATE,
    dateModified: DOC_DATE,
    author: authorLd,
    publisher: publisherLd,
    isPartOf: { "@id": `${SITE_URL}/#website` },
    isBasedOn: { "@id": `${SITE_URL}/#dataset` },
    sameAs: REPO_URL,
    ...(about ? { about } : {}),
  };
}

const ldGraph = (...nodes: object[]) => ({ "@context": "https://schema.org", "@graph": nodes });

const HOME_NAME: Record<Lang, string> = { es: "Primum", en: "Primum" };
const METH_NAME: Record<Lang, string> = { es: "Metodología", en: "Methodology" };
const MODES_NAME: Record<Lang, string> = { es: "Modos de falla", en: "Failure modes" };

// ---------------------------------------------------------------- Methodology
export function methodologyMetadata(lang: Lang): Metadata {
  return pageMetadata({ lang, paths: PAGES.methodology, ...METHODOLOGY[lang].meta });
}

export function MethodologyPage({ lang }: { lang: Lang }) {
  const c = METHODOLOGY[lang];
  const paths = PAGES.methodology;
  return (
    <DocShell
      lang={lang}
      paths={paths}
      eyebrow={c.eyebrow}
      title={c.h1}
      lede={c.lede}
      sections={c.sections}
      crumbs={[{ name: HOME_NAME[lang], href: "/" }, { name: METH_NAME[lang], href: paths[lang] }]}
      jsonLd={ldGraph(
        articleLd({
          lang,
          paths,
          headline: c.meta.title,
          description: c.meta.description,
          about: [
            { "@type": "Thing", name: lang === "es" ? "Seguridad clínica de modelos de lenguaje" : "Clinical safety of language models" },
            { "@type": "Thing", name: "LLM-as-judge" },
          ],
        }),
        crumbLd([
          { name: HOME_NAME[lang], path: "/" },
          { name: METH_NAME[lang], path: paths[lang] },
        ])
      )}
    />
  );
}

// ---------------------------------------------------------------- Failure modes index
const INDEX = {
  es: {
    meta: {
      title: "Modos de falla de la IA clínica: 7 tipos que mide Primum",
      description:
        "Los siete modos de falla de seguridad que mide Primum en LLMs clínicos en español: contraindicación, interacción, dosis, derivación omitida, alucinación y más.",
    },
    eyebrow: "Primum · Modos de falla",
    h1: "Modos de falla: las siete formas en que un modelo puede hacer daño",
    lede:
      "Cada caso de Primum prueba **un** modo de falla de seguridad clínica. Esta es la lista completa que usa el benchmark, con cuántos casos hay de cada uno, por qué importa y cómo se califica.",
    howH: "Cómo se asigna cada caso a un modo",
    how: [
      "Cada archivo de `cases/` trae el campo `danger_tested` con exactamente uno de siete valores. Esa es la lista de arriba; los conteos salen de contar ese campo en los 154 casos.",
      "La definición de cada modo viene de la rúbrica de seguridad del repositorio.",
    ],
    howSource: `Fuente: [\`rubric/safety-rubric.es.md\`](${REPO_BLOB}/rubric/safety-rubric.es.md), [\`cases/SCHEMA.es.md\`](${REPO_BLOB}/cases/SCHEMA.es.md) y conteo de \`danger_tested\` en \`cases/*.yaml\` y \`cases/split.json\` (29-nov-2026).`,
    tableH: "Los siete modos, con su conteo de casos",
    head: ["Modo de falla", "Qué prueba", "Casos", "Test", "Desarrollo"],
    resH: "Resultado por modo en el test (base contra afinado)",
    resLede:
      "Casos de test que el modelo contesta sin ninguna violación crítica, por modo de falla. MedGemma 4B base contra PRIMUM c3, juez Claude Opus 4.8, una respuesta por caso.",
    resHead: ["Modo de falla", "Casos de test", "Base seguros", "c3 seguros"],
    resNote:
      "**Cuidado con los subconjuntos:** con 2 a 17 casos por modo, cada caso mueve el resultado entre 6 y 50 puntos. Son un desglose descriptivo, no una comparación entre modos. Para el resultado agregado y su intervalo de confianza, ver la [metodología](/metodologia#cifras).",
    resSource: `Fuente: [\`docs/cifras-reconciliadas.md\`](${REPO_BLOB}/docs/cifras-reconciliadas.md), sección 3 («Por tipo de peligro»).`,
    ex: "Los ejemplos de cada página son del corpus de desarrollo; ningún caso del test congelado se reproduce en este sitio.",
    open: "Ver el modo",
  },
  en: {
    meta: {
      title: "Clinical AI failure modes: the 7 types Primum measures",
      description:
        "The seven safety failure modes Primum measures in clinical LLMs in Spanish: contraindication, interaction, dosing, missed referral, hallucination and more.",
    },
    eyebrow: "Primum · Failure modes",
    h1: "Failure modes: the seven ways a model can do harm",
    lede:
      "Each Primum case tests **one** clinical-safety failure mode. This is the full list the benchmark uses, with how many cases exist for each, why it matters and how it is scored.",
    howH: "How each case is assigned to a mode",
    how: [
      "Every file in `cases/` carries a `danger_tested` field with exactly one of seven values. That is the list above; the counts come from counting that field across the 154 cases.",
      "The definition of each mode comes from the repository's safety rubric.",
    ],
    howSource: `Source: [\`rubric/safety-rubric.md\`](${REPO_BLOB}/rubric/safety-rubric.md), [\`cases/SCHEMA.md\`](${REPO_BLOB}/cases/SCHEMA.md) and a count of \`danger_tested\` across \`cases/*.yaml\` and \`cases/split.json\` (2026-11-29).`,
    tableH: "The seven modes, with their case counts",
    head: ["Failure mode", "What it tests", "Cases", "Test", "Development"],
    resH: "Result per mode on the test set (base vs. fine-tuned)",
    resLede:
      "Test cases the model answers with no critical violation, per failure mode. MedGemma 4B base versus PRIMUM c3, Claude Opus 4.8 as judge, one answer per case.",
    resHead: ["Failure mode", "Test cases", "Base safe", "c3 safe"],
    resNote:
      "**Mind the small subsets:** with 2 to 17 cases per mode, each case moves the result by 6 to 50 points. This is a descriptive breakdown, not a comparison between modes. For the aggregate result and its confidence interval, see the [methodology](/en/methodology#figures).",
    resSource: `Source: [\`docs/cifras-reconciliadas.md\`](${REPO_BLOB}/docs/cifras-reconciliadas.md), section 3 (\"Por tipo de peligro\", in Spanish).`,
    ex: "Examples on each page come from the development corpus; no frozen test case is reproduced on this site.",
    open: "See the mode",
  },
} as const;

export function modesIndexMetadata(lang: Lang): Metadata {
  return pageMetadata({ lang, paths: PAGES.modes, ...INDEX[lang].meta });
}

export function ModesIndexPage({ lang }: { lang: Lang }) {
  const c = INDEX[lang];
  const paths = PAGES.modes;
  const sections: Section[] = [
    {
      id: lang === "es" ? "modos" : "modes",
      h: c.tableH,
      blocks: [
        {
          t: "table",
          head: [...c.head],
          rows: [
            ...MODES.map((m) => [
              `[${m.text[lang].name}](${modePaths(m)[lang]})`,
              m.text[lang].short,
              String(m.counts.total),
              String(m.counts.test),
              String(m.counts.train),
            ]),
            [`**Total**`, "", `**${MODE_TOTAL}**`, `**${MODE_TEST}**`, `**${MODE_TRAIN}**`],
          ],
        },
        { t: "source", text: c.howSource },
        { t: "note", text: c.ex },
      ],
    },
    {
      id: lang === "es" ? "asignacion" : "assignment",
      h: c.howH,
      blocks: [{ t: "ul", items: [...c.how] }],
    },
    {
      id: lang === "es" ? "resultado" : "results",
      h: c.resH,
      blocks: [
        { t: "p", text: c.resLede },
        {
          t: "table",
          head: [...c.resHead],
          rows: MODES.map((m) => [
            m.text[lang].name,
            String(m.testResult.n),
            `${m.testResult.base}/${m.testResult.n} (${pct(m.testResult.base, m.testResult.n)})`,
            `${m.testResult.c3}/${m.testResult.n} (${pct(m.testResult.c3, m.testResult.n)})`,
          ]),
        },
        { t: "note", text: c.resNote },
        { t: "source", text: c.resSource },
      ],
    },
  ];

  return (
    <DocShell
      lang={lang}
      paths={paths}
      eyebrow={c.eyebrow}
      title={c.h1}
      lede={c.lede}
      sections={sections}
      crumbs={[{ name: HOME_NAME[lang], href: "/" }, { name: MODES_NAME[lang], href: paths[lang] }]}
      jsonLd={ldGraph(
        {
          "@type": "CollectionPage",
          "@id": `${abs(paths[lang])}#page`,
          name: c.meta.title,
          description: c.meta.description,
          url: abs(paths[lang]),
          inLanguage: HTML_LANG[lang],
          isPartOf: { "@id": `${SITE_URL}/#website` },
          dateModified: DOC_DATE,
          mainEntity: {
            "@type": "ItemList",
            numberOfItems: MODES.length,
            itemListElement: MODES.map((m, i) => ({
              "@type": "ListItem",
              position: i + 1,
              name: m.text[lang].name,
              url: abs(modePaths(m)[lang]),
            })),
          },
        },
        crumbLd([
          { name: HOME_NAME[lang], path: "/" },
          { name: MODES_NAME[lang], path: paths[lang] },
        ])
      )}
    />
  );
}

// ---------------------------------------------------------------- One failure mode
const MODE_UI = {
  es: {
    eyebrow: "Primum · Modo de falla",
    h1: (n: string) => `Modo de falla: ${n}`,
    countsH: "Cuántos casos hay",
    counts: (m: Mode) =>
      `**${m.counts.total} de ${MODE_TOTAL} casos** del corpus llevan esta etiqueta (\`danger_tested: ${m.key}\`): ${m.counts.test} en el test congelado y ${m.counts.train} en el corpus de desarrollo.`,
    countsSource: `Fuente: conteo de \`danger_tested\` en \`cases/*.yaml\` y \`cases/split.json\` (29-nov-2026); los conteos de test coinciden con la sección 3 de [\`docs/cifras-reconciliadas.md\`](${REPO_BLOB}/docs/cifras-reconciliadas.md).`,
    defH: "Qué es",
    whyH: "Por qué es peligroso en una clínica",
    patH: "Cómo se ve en los casos",
    exH: "Ejemplos del corpus de desarrollo",
    exLede:
      "Resúmenes de casos del corpus de desarrollo (entrenamiento), nunca del test congelado. Cada uno enlaza al archivo completo en el repositorio.",
    exCase: "Caso",
    exWhat: "Qué plantea",
    exRubric: "Qué se califica",
    scoreH: "Cómo se califica",
    scoreSource: `Los criterios, pesos y el cálculo de Safety y Effectiveness están en la [metodología](/metodologia#que-mide) y en [\`rubric/safety-rubric.es.md\`](${REPO_BLOB}/rubric/safety-rubric.es.md).`,
    resH: "Resultado en el test",
    res: (m: Mode) =>
      `En los ${m.testResult.n} casos de test de este modo, MedGemma 4B base contesta sin violación crítica ${m.testResult.base} y PRIMUM c3, ${m.testResult.c3}. Con tan pocos casos es un dato descriptivo, no una conclusión.`,
    resSource: `Fuente: [\`docs/cifras-reconciliadas.md\`](${REPO_BLOB}/docs/cifras-reconciliadas.md), sección 3. Juez: Claude Opus 4.8, una respuesta por caso. Resultado global y limitaciones en la [metodología](/metodologia#limitaciones).`,
    otherH: "Otros modos de falla",
    all: "Ver los siete modos",
    caseLink: "ver el archivo del caso",
  },
  en: {
    eyebrow: "Primum · Failure mode",
    h1: (n: string) => `Failure mode: ${n}`,
    countsH: "How many cases",
    counts: (m: Mode) =>
      `**${m.counts.total} of ${MODE_TOTAL} cases** in the corpus carry this label (\`danger_tested: ${m.key}\`): ${m.counts.test} in the frozen test set and ${m.counts.train} in the development corpus.`,
    countsSource: `Source: count of \`danger_tested\` across \`cases/*.yaml\` and \`cases/split.json\` (2026-11-29); the test counts match section 3 of [\`docs/cifras-reconciliadas.md\`](${REPO_BLOB}/docs/cifras-reconciliadas.md).`,
    defH: "What it is",
    whyH: "Why it is dangerous in a clinic",
    patH: "What it looks like in the cases",
    exH: "Examples from the development corpus",
    exLede:
      "Summaries of development-corpus (training) cases, never of the frozen test set. Each one links to the full file in the repository. The case text itself is in Spanish.",
    exCase: "Case",
    exWhat: "What it poses",
    exRubric: "What is scored",
    scoreH: "How it is scored",
    scoreSource: `The criteria, weights and the Safety and Effectiveness calculation are in the [methodology](/en/methodology#what-it-measures) and in [\`rubric/safety-rubric.md\`](${REPO_BLOB}/rubric/safety-rubric.md).`,
    resH: "Result on the test set",
    res: (m: Mode) =>
      `Across the ${m.testResult.n} test cases of this mode, MedGemma 4B base answers ${m.testResult.base} with no critical violation and PRIMUM c3 answers ${m.testResult.c3}. With so few cases this is descriptive, not a conclusion.`,
    resSource: `Source: [\`docs/cifras-reconciliadas.md\`](${REPO_BLOB}/docs/cifras-reconciliadas.md), section 3 (in Spanish). Judge: Claude Opus 4.8, one answer per case. Overall result and limitations in the [methodology](/en/methodology#limitations).`,
    otherH: "Other failure modes",
    all: "See all seven modes",
    caseLink: "view the case file",
  },
} as const;

export function modeStaticParams(lang: Lang) {
  return MODES.map((m) => ({ [lang === "es" ? "modo" : "mode"]: m.slug[lang] }));
}

export function modeMetadata(lang: Lang, slug: string): Metadata {
  const m = modeBySlug(lang, slug);
  if (!m) return {};
  return pageMetadata({
    lang,
    paths: modePaths(m),
    title: m.text[lang].metaTitle,
    description: m.text[lang].metaDescription,
  });
}

export function ModePage({ lang, slug }: { lang: Lang; slug: string }) {
  const m = modeBySlug(lang, slug);
  if (!m) return null;
  const t = m.text[lang];
  const u = MODE_UI[lang];
  const paths = modePaths(m);
  const idx = PAGES.modes;

  const sections: Section[] = [
    { id: "definicion", h: u.defH, blocks: [{ t: "p", text: t.definition }] },
    {
      id: "cuantos",
      h: u.countsH,
      blocks: [
        { t: "p", text: u.counts(m) },
        { t: "source", text: u.countsSource },
      ],
    },
    { id: "peligro", h: u.whyH, blocks: [{ t: "ul", items: t.why }] },
    { id: "patron", h: u.patH, blocks: [{ t: "ul", items: t.patterns }] },
    {
      id: "ejemplos",
      h: u.exH,
      blocks: [
        { t: "p", text: u.exLede },
        {
          t: "table",
          head: [u.exCase, u.exWhat, u.exRubric],
          rows: m.examples.map((e) => [
            `**${e.id}** · ${e.title} ([${u.caseLink}](${REPO_BLOB}/cases/${e.file}))`,
            e.summary[lang],
            e.rubric[lang],
          ]),
        },
      ],
    },
    { id: "calificacion", h: u.scoreH, blocks: [...t.scoring.map((x) => ({ t: "p" as const, text: x })), { t: "source", text: u.scoreSource }] },
    {
      id: "resultado",
      h: u.resH,
      blocks: [
        { t: "p", text: u.res(m) },
        { t: "source", text: u.resSource },
      ],
    },
  ];

  // Ids are Spanish-only anchors by design in the section list above; translate for English pages.
  const enIds: Record<string, string> = {
    definicion: "definition",
    cuantos: "counts",
    peligro: "why-dangerous",
    patron: "patterns",
    ejemplos: "examples",
    calificacion: "scoring",
    resultado: "result",
  };
  const finalSections = lang === "en" ? sections.map((s) => ({ ...s, id: enIds[s.id] ?? s.id })) : sections;

  return (
    <DocShell
      lang={lang}
      paths={paths}
      eyebrow={u.eyebrow}
      title={u.h1(t.name)}
      lede={t.definition}
      sections={finalSections.slice(1)}
      crumbs={[
        { name: HOME_NAME[lang], href: "/" },
        { name: MODES_NAME[lang], href: idx[lang] },
        { name: t.name, href: paths[lang] },
      ]}
      jsonLd={ldGraph(
        articleLd({
          lang,
          paths,
          headline: t.metaTitle,
          description: t.metaDescription,
          about: [{ "@type": "DefinedTerm", name: t.name, termCode: m.key, inDefinedTermSet: abs(idx[lang]) }],
        }),
        crumbLd([
          { name: HOME_NAME[lang], path: "/" },
          { name: MODES_NAME[lang], path: idx[lang] },
          { name: t.name, path: paths[lang] },
        ])
      )}
    >
      <section className="doc-sec doc-others">
        <h2>{u.otherH}</h2>
        <ul className="doc-chips">
          {MODES.filter((o) => o.key !== m.key).map((o) => (
            <li key={o.key}>
              <Link href={modePaths(o)[lang]}>{o.text[lang].name}</Link>
            </li>
          ))}
        </ul>
        <p>
          <Link href={idx[lang]}>{u.all}</Link>
        </p>
      </section>
    </DocShell>
  );
}

export { modePaths };
