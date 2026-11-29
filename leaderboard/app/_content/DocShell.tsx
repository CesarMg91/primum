import Link from "next/link";
import type { ReactNode } from "react";
import { PAGES, REPO_URL, HTML_LANG, abs, type Lang, type PathPair } from "./site";

export type Block =
  | { t: "p"; text: string }
  | { t: "ul"; items: string[] }
  | { t: "table"; head: string[]; rows: string[][] }
  | { t: "note"; text: string }
  | { t: "source"; text: string }
  | { t: "pre"; text: string };

export type Section = { id: string; h: string; blocks: Block[] };

function linkLabel(t: string) {
  return t.startsWith("`") && t.endsWith("`") ? <code>{t.slice(1, -1)}</code> : t;
}

/** Minimal inline markup: `code`, **bold**, [text](url). Content is static, authored in this repo. */
export function Rich({ text }: { text: string }) {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g);
  return (
    <>
      {parts.map((p, i) => {
        if (p.startsWith("`")) return <code key={i}>{p.slice(1, -1)}</code>;
        if (p.startsWith("**")) return <strong key={i}>{p.slice(2, -2)}</strong>;
        const m = p.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
        if (m) {
          return /^https?:/.test(m[2]) ? (
            <a key={i} href={m[2]} rel="noopener">{linkLabel(m[1])}</a>
          ) : (
            <Link key={i} href={m[2]}>{linkLabel(m[1])}</Link>
          );
        }
        return p;
      })}
    </>
  );
}

export function Blocks({ blocks }: { blocks: Block[] }) {
  return (
    <>
      {blocks.map((b, i) => {
        switch (b.t) {
          case "p": return <p key={i}><Rich text={b.text} /></p>;
          case "ul": return <ul key={i}>{b.items.map((it, j) => <li key={j}><Rich text={it} /></li>)}</ul>;
          case "note": return <div key={i} className="doc-note"><Rich text={b.text} /></div>;
          case "source": return <p key={i} className="doc-source"><Rich text={b.text} /></p>;
          case "pre": return <pre key={i}>{b.text}</pre>;
          case "table":
            return (
              <div key={i} className="doc-table table-scroll">
                <table>
                  <thead><tr>{b.head.map((h, j) => <th key={j}>{h}</th>)}</tr></thead>
                  <tbody>
                    {b.rows.map((r, j) => (
                      <tr key={j}>{r.map((c, k) => <td key={k}><Rich text={c} /></td>)}</tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
        }
      })}
    </>
  );
}

const UI = {
  es: {
    board: "Leaderboard",
    method: "Metodología",
    modes: "Modos de falla",
    repo: "Repositorio en GitHub",
    switchTo: "English",
    toc: "En esta página",
    disclaimer: "Esto no constituye consejo médico. Los casos son sintéticos y sirven para investigar y evaluar modelos.",
    nav: "Navegación de documentación",
  },
  en: {
    board: "Leaderboard",
    method: "Methodology",
    modes: "Failure modes",
    repo: "GitHub repository",
    switchTo: "Español",
    toc: "On this page",
    disclaimer: "This is not medical advice. The cases are synthetic and exist for model research and evaluation.",
    nav: "Documentation navigation",
  },
} as const;

export function DocShell(props: {
  lang: Lang;
  paths: PathPair; // this page's es/en paths (for the language switch)
  eyebrow: string;
  title: string;
  lede: string;
  sections?: Section[];
  children?: ReactNode;
  jsonLd: object;
  crumbs?: { name: string; href: string }[];
}) {
  const { lang, paths, eyebrow, title, lede, sections = [], children, jsonLd, crumbs } = props;
  const u = UI[lang];
  const other: Lang = lang === "es" ? "en" : "es";
  const boardHref = "/";
  return (
    <main className="wrap doc" lang={HTML_LANG[lang]}>
      <nav className="doc-nav" aria-label={u.nav}>
        <Link href={boardHref}>{u.board}</Link>
        <Link href={PAGES.methodology[lang]}>{u.method}</Link>
        <Link href={PAGES.modes[lang]}>{u.modes}</Link>
        <a href={REPO_URL} rel="noopener">{u.repo}</a>
        <a className="doc-lang" href={paths[other]} hrefLang={other} lang={HTML_LANG[other]}>{u.switchTo}</a>
      </nav>

      {crumbs && crumbs.length > 0 && (
        <p className="doc-crumbs">
          {crumbs.map((c, i) => (
            <span key={c.href}>
              {i > 0 && " / "}
              <Link href={c.href}>{c.name}</Link>
            </span>
          ))}
        </p>
      )}

      <p className="eyebrow">{eyebrow}</p>
      <h1>{title}</h1>
      <p className="lede doc-lede"><Rich text={lede} /></p>

      {sections.length > 1 && (
        <nav className="doc-toc" aria-label={u.toc}>
          <b>{u.toc}</b>
          <ol>
            {sections.map((s) => <li key={s.id}><a href={`#${s.id}`}>{s.h}</a></li>)}
          </ol>
        </nav>
      )}

      {sections.map((s) => (
        <section key={s.id} id={s.id} className="doc-sec">
          <h2>{s.h}</h2>
          <Blocks blocks={s.blocks} />
        </section>
      ))}

      {children}

      <footer className="doc-footer">
        <p>
          <Link href={boardHref}>{u.board}</Link> · <a href={REPO_URL} rel="noopener">{u.repo}</a> ·{" "}
          <Link href={PAGES.methodology[lang]}>{u.method}</Link> · <Link href={PAGES.modes[lang]}>{u.modes}</Link>
        </p>
        <p>{u.disclaimer}</p>
      </footer>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </main>
  );
}

export { abs };
