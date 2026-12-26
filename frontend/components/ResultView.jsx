"use client";

import { useMemo, useState } from "react";
import { useDispatch } from "react-redux";
import Markdown from "./Markdown";
import { deleteResearch, startNew } from "@/lib/researchSlice";
import {
  extractSources,
  formatDate,
  parseCritic,
  parseSearchResults,
  prettifyUrl,
  readingMinutes,
  wordCount,
} from "@/lib/parse";
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  Clock,
  Copy,
  Download,
  FileText,
  Globe,
  MessageSquareQuote,
  Sparkles,
  Trash2,
  TriangleAlert,
} from "lucide-react";

function ScoreRing({ score }) {
  const safe = score ?? 0;
  const deg = Math.max(0, Math.min(100, (safe / 10) * 100)) * 3.6;
  return (
    <div className="score-ring" style={{ "--deg": `${deg}deg` }}>
      <div className="score-ring-inner">
        <span className="score-num">{score != null ? score : "–"}</span>
        <span className="score-den">/10</span>
      </div>
    </div>
  );
}

export default function ResultView({ item, onToast }) {
  const dispatch = useDispatch();
  const [tab, setTab] = useState("report");
  const [showSnapshot, setShowSnapshot] = useState(false);

  const critic = useMemo(() => parseCritic(item.feedback), [item.feedback]);
  const sources = useMemo(
    () => extractSources(item.search_results, item.scraped_content, item.report),
    [item]
  );
  const searchResults = useMemo(() => parseSearchResults(item.search_results), [item.search_results]);
  const words = useMemo(() => wordCount(item.report), [item.report]);
  const minutes = useMemo(() => readingMinutes(item.report), [item.report]);

  async function copyReport() {
    try {
      await navigator.clipboard.writeText(item.report);
      onToast("Report copied to clipboard");
    } catch {
      onToast("Could not copy report");
    }
  }

  function downloadReport() {
    const slug = item.topic.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 60) || "report";
    const body = `# ${item.topic}\n\n${item.report}\n\n---\n\n## Critic Review\n\n${item.feedback}\n`;
    const blob = new Blob([body], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${slug}.md`;
    a.click();
    URL.revokeObjectURL(url);
    onToast("Report downloaded");
  }

  return (
    <article className="result">
      <div className="result-head">
        <div className="eyebrow">
          <Sparkles size={13} /> Research report
        </div>
        <h1 className="result-title">{item.topic}</h1>
        <div className="result-meta">
          <span>{formatDate(item.createdAt)}</span>
          <span className="dot" />
          <span>{words.toLocaleString()} words</span>
          <span className="dot" />
          <span>{minutes} min read</span>
        </div>

        <div className="result-actions">
          <button className="btn btn-ghost" onClick={copyReport}>
            <Copy size={15} /> Copy
          </button>
          <button className="btn btn-ghost" onClick={downloadReport}>
            <Download size={15} /> Export
          </button>
          <button
            className="btn btn-ghost btn-danger"
            onClick={() => dispatch(deleteResearch(item.id))}
          >
            <Trash2 size={15} /> Delete
          </button>
          <button className="btn btn-primary" onClick={() => dispatch(startNew())}>
            <Sparkles size={15} /> New research
          </button>
        </div>
      </div>

      <div className="stat-grid">
        <div className="stat">
          <div className="stat-icon"><MessageSquareQuote size={16} /></div>
          <div>
            <div className="stat-label">Critic score</div>
            <div className="stat-value">
              {critic.score != null ? `${critic.score}/10` : "Reviewed"}
            </div>
          </div>
        </div>
        <div className="stat">
          <div className="stat-icon"><Globe size={16} /></div>
          <div>
            <div className="stat-label">Sources found</div>
            <div className="stat-value">{sources.length}</div>
          </div>
        </div>
        <div className="stat">
          <div className="stat-icon"><FileText size={16} /></div>
          <div>
            <div className="stat-label">Report length</div>
            <div className="stat-value">{words.toLocaleString()} words</div>
          </div>
        </div>
        <div className="stat">
          <div className="stat-icon"><Clock size={16} /></div>
          <div>
            <div className="stat-label">Reading time</div>
            <div className="stat-value">{minutes} min</div>
          </div>
        </div>
      </div>

      <div className="tabs" role="tablist">
        <button
          role="tab"
          aria-selected={tab === "report"}
          className={`tab ${tab === "report" ? "active" : ""}`}
          onClick={() => setTab("report")}
        >
          <FileText size={15} /> Report
        </button>
        <button
          role="tab"
          aria-selected={tab === "critic"}
          className={`tab ${tab === "critic" ? "active" : ""}`}
          onClick={() => setTab("critic")}
        >
          <MessageSquareQuote size={15} /> Critic review
          {critic.score != null && <span className="tab-badge">{critic.score}</span>}
        </button>
        <button
          role="tab"
          aria-selected={tab === "sources"}
          className={`tab ${tab === "sources" ? "active" : ""}`}
          onClick={() => setTab("sources")}
        >
          <Globe size={15} /> Sources
          {sources.length > 0 && <span className="tab-badge neutral">{sources.length}</span>}
        </button>
      </div>

      {tab === "report" && (
        <section className="panel report-panel">
          {item.report ? (
            <Markdown>{item.report}</Markdown>
          ) : (
            <p className="muted">No report content was returned.</p>
          )}
        </section>
      )}

      {tab === "critic" && (
        <section className="panel critic-panel">
          {critic.structured ? (
            <>
              <div className="critic-top">
                <ScoreRing score={critic.score} />
                <div className="critic-verdict">
                  <div className="critic-kicker">Editorial verdict</div>
                  <p>{critic.verdict || "The critic reviewed the report."}</p>
                </div>
              </div>
              <div className="critic-cols">
                <div className="critic-box good">
                  <h3><Check size={16} /> Strengths</h3>
                  {critic.strengths.length ? (
                    <ul>
                      {critic.strengths.map((s, i) => (
                        <li key={i}>{s}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="muted">None listed.</p>
                  )}
                </div>
                <div className="critic-box warn">
                  <h3><TriangleAlert size={16} /> Areas to improve</h3>
                  {critic.improvements.length ? (
                    <ul>
                      {critic.improvements.map((s, i) => (
                        <li key={i}>{s}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="muted">None listed.</p>
                  )}
                </div>
              </div>
            </>
          ) : item.feedback ? (
            <Markdown>{item.feedback}</Markdown>
          ) : (
            <p className="muted">No critic feedback was returned.</p>
          )}
        </section>
      )}

      {tab === "sources" && (
        <section className="panel sources-panel">
          {searchResults.length > 0 ? (
            <ol className="source-list">
              {searchResults.map((r, i) => (
                <li key={`${r.url}-${i}`} className="source-card">
                  <div className="source-index">{String(i + 1).padStart(2, "0")}</div>
                  <div className="source-body">
                    <a
                      className="source-title"
                      href={r.url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {r.title}
                    </a>
                    <div className="source-url">
                      <Globe size={12} /> {prettifyUrl(r.url)}
                    </div>
                    {r.snippet && <p className="source-snippet">{r.snippet}</p>}
                  </div>
                  <a
                    className="source-open"
                    href={r.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Open source"
                  >
                    <ArrowUpRight size={16} />
                  </a>
                </li>
              ))}
            </ol>
          ) : sources.length > 0 ? (
            <ul className="source-list">
              {sources.map((s, i) => (
                <li key={`${s.url}-${i}`} className="source-card">
                  <div className="source-index">{String(i + 1).padStart(2, "0")}</div>
                  <div className="source-body">
                    <a className="source-title" href={s.url} target="_blank" rel="noopener noreferrer">
                      {s.title}
                    </a>
                    <div className="source-url">{s.url}</div>
                  </div>
                  <a className="source-open" href={s.url} target="_blank" rel="noopener noreferrer">
                    <ArrowUpRight size={16} />
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p className="muted">No sources were captured for this research.</p>
          )}

          {item.scraped_content && (
            <div className="snapshot">
              <button className="snapshot-toggle" onClick={() => setShowSnapshot((v) => !v)}>
                <span>Scraped page snapshot</span>
                <ChevronDown size={16} className={showSnapshot ? "rotated" : ""} />
              </button>
              {showSnapshot && <pre className="snapshot-body">{item.scraped_content}</pre>}
            </div>
          )}
        </section>
      )}
    </article>
  );
}
