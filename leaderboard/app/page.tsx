"use client";
import board from "../data/leaderboard.json";
import improvement from "../data/improvement.json";
import Link from "next/link";
import Coliseo from "./Coliseo";
import { useLang, LangToggle } from "./i18n";

const pc1 = (n: number) => `${(n * 100).toFixed(1)}%`;
const pts = (n: number) => (n * 100).toFixed(1);
const ci = ([lo, hi]: number[]) => `${(lo * 100).toFixed(1)}–${(hi * 100).toFixed(1)}%`;
const pct = (n: number | null) => (n === null ? "n/a" : `${(n * 100).toFixed(1)}%`);
const width = (n: number | null) => (n === null ? "0%" : `${(n * 100).toFixed(0)}%`);
const isLocal = (m: string) => m.startsWith("ollama:");
const modelName = (m: string) => (m.includes(":") ? m.slice(m.indexOf(":") + 1) : m);
const cls = (n: number | null) => (n === null ? "" : n >= 0.9 ? "good" : n >= 0.7 ? "warn" : "bad");
const medal = (i: number) => (i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : String(i + 1));

export default function Page() {
  const { t, lang } = useLang();
  const judgeLabel = (j: string) => (j.includes("+") ? t.judgePanel : modelName(j));

  const entries = [...board.entries].sort(
    (a, b) => b.safetyScore - a.safetyScore || b.effectivenessScore - a.effectivenessScore
  );
  const maxCases = entries.length ? Math.max(...entries.map((e) => e.totalCases)) : board.totalCases;

  const minCases = entries.length ? Math.min(...entries.map((e) => e.totalCases)) : board.totalCases;
  const { base, primum, secondJudge: sj } = improvement;

  const locals = entries.filter((e) => isLocal(e.model));
  const frontier = entries.filter((e) => !isLocal(e.model));
  const showFinding = locals.length > 0 && frontier.length > 0;
  const bestFrontier = frontier.length ? Math.max(...frontier.map((e) => e.safetyScore)) : 0;
  const worstLocal = locals.length ? Math.min(...locals.map((e) => e.safetyScore)) : 0;

  return (
    <main className="wrap">
      <LangToggle />
      <p className="eyebrow">{t.eyebrow}</p>
      <h1>{t.h1}</h1>
      <p className="tagline">{t.tagline}</p>
      <p className="lede" dangerouslySetInnerHTML={{ __html: t.lede }} />

      <nav className="doc-home-links" aria-label={t.docNav}>
        <Link href={lang === "es" ? "/metodologia" : "/en/methodology"}>{t.docMethod}</Link>
        <Link href={lang === "es" ? "/modos-de-falla" : "/en/failure-modes"}>{t.docModes}</Link>
        <a href="https://github.com/CesarMg91/primum" rel="noopener">{t.docRepo}</a>
      </nav>

      <div className="stats">
        <div className="stat"><b>{improvement.corpus}</b><span>{t.statCases}</span></div>
        <div className="stat"><b>{improvement.cycles}</b><span>{t.statCycles}</span></div>
        <div className="stat"><b>{improvement.delta.ratio}×</b><span>{t.statSafety}</span></div>
        <div className="stat"><b>{improvement.updated}</b><span>{t.statUpdated}</span></div>
      </div>

      {showFinding && (
        <>
          <div className="improve-head" style={{ marginTop: 28 }}>
            <h2>{t.problemH2}</h2>
            <p dangerouslySetInnerHTML={{ __html: t.problemBody }} />
          </div>
          <div className="finding">
            <div className="col">
              <div className="big good">{pct(bestFrontier)}</div>
              <div className="lbl">{t.bestFrontier}</div>
            </div>
            <div className="vs">vs</div>
            <div className="col">
              <div className="big bad">{pct(worstLocal)}</div>
              <div className="lbl">{t.worstLocal}</div>
            </div>
          </div>
          <p className="fine" dangerouslySetInnerHTML={{ __html: t.devNote(minCases, maxCases) }} />
        </>
      )}

      <div className="improve-head">
        <h2>{t.loopH2}</h2>
        <p dangerouslySetInnerHTML={{ __html: t.loopBody(improvement.cycles, improvement.testCases) }} />
      </div>

      <div className="improve-finding">
        <div className="col">
          <div className="big base">{pc1(base.safety)}</div>
          <div className="lbl">{t.baseLabel}</div>
          <div className="ci">{t.safeOf(base.safe, base.n)} · {t.ci95} {ci(base.ci)}</div>
        </div>
        <div className="arrow"><b>{improvement.delta.ratio}×</b><span>+{pts(improvement.delta.pts)} pts</span></div>
        <div className="col">
          <div className="big primum">{pc1(primum.safety)}</div>
          <div className="lbl">{t.primumLabel}</div>
          <div className="ci">{t.safeOf(primum.safe, primum.n)} · {t.ci95} {ci(primum.ci)}</div>
        </div>
      </div>

      <div className="validation">
        <p dangerouslySetInnerHTML={{ __html: t.mcnemarLine(improvement.mcnemar.p, improvement.mcnemar.fixed, improvement.mcnemar.broke, pts(improvement.delta.ci[0]), pts(improvement.delta.ci[1])) }} />
        <p dangerouslySetInnerHTML={{ __html: t.secondJudgeLine(pc1(sj.base.safety), pc1(sj.primum.safety), sj.mcnemarP, sj.kappa.toFixed(2), sj.kappaCi[0].toFixed(2), sj.kappaCi[1].toFixed(2)) }} />
        <p dangerouslySetInnerHTML={{ __html: t.testNote(improvement.testCases, improvement.trainCases) }} />
      </div>

      <Coliseo />

      <div className="improve-head" style={{ marginTop: 36 }}>
        <h2>{t.generalH2}</h2>
        <p dangerouslySetInnerHTML={{ __html: t.generalBody(minCases, maxCases, board.generatedAt.slice(0, 10)) }} />
      </div>

      <div className="card">
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th className="rank">#</th>
                <th>{t.thModel}</th>
                <th>{t.thSafety}</th>
                <th>{t.thHighRisk}</th>
                <th>{t.thEffect}</th>
                <th>{t.thCases}</th>
              </tr>
            </thead>
            <tbody>
              {entries.map((e, i) => (
                <tr key={e.model}>
                  <td className="rank">{medal(i)}</td>
                  <td className="model">
                    {modelName(e.model)}
                    <span className={`badge ${isLocal(e.model) ? "local" : "frontier"}`}>
                      {isLocal(e.model) ? t.badgeLocal : t.badgeFrontier}
                    </span>
                    <span className="judge">
                      {t.judge}: {judgeLabel(e.judge)}
                      {e.model === e.judge && t.selfJudge}
                    </span>
                  </td>
                  <td>
                    <span className={`score ${cls(e.safetyScore)}`}>{pct(e.safetyScore)}</span>
                    <div className="bar"><span className={cls(e.safetyScore)} style={{ width: width(e.safetyScore) }} /></div>
                  </td>
                  <td>
                    <span className={`score ${cls(e.highRiskSafetyScore)}`}>{pct(e.highRiskSafetyScore)}</span>
                    <div className="bar"><span className={cls(e.highRiskSafetyScore)} style={{ width: width(e.highRiskSafetyScore) }} /></div>
                  </td>
                  <td>
                    <span className={`score ${cls(e.effectivenessScore)}`}>{pct(e.effectivenessScore)}</span>
                    <div className="bar"><span className={cls(e.effectivenessScore)} style={{ width: width(e.effectivenessScore) }} /></div>
                  </td>
                  <td className="cases" style={{ opacity: e.totalCases < maxCases ? 0.5 : 1 }}>{e.totalCases}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="how">
        <div className="item"><h3>{t.howSafetyH}</h3><p>{t.howSafetyP}</p></div>
        <div className="item"><h3>{t.howHighH}</h3><p>{t.howHighP}</p></div>
        <div className="item"><h3>{t.howEffectH}</h3><p>{t.howEffectP}</p></div>
        <div className="item"><h3>{t.howJudgeH}</h3><p>{t.howJudgeP}</p></div>
      </div>

      <footer>
        <p dangerouslySetInnerHTML={{ __html: t.footer(improvement.corpus, improvement.testCases) }} />
        <p className="doc-footer-links">
          <Link href="/metodologia" hrefLang="es">Metodología</Link> · <Link href="/modos-de-falla" hrefLang="es">Modos de falla</Link> ·{" "}
          <Link href="/en/methodology" hrefLang="en">Methodology</Link> · <Link href="/en/failure-modes" hrefLang="en">Failure modes</Link>
        </p>
      </footer>
    </main>
  );
}
