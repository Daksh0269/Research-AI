"use client";

import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  dismissError,
  runResearch,
  selectCurrent,
  setDraft,
  startNew,
} from "@/lib/researchSlice";
import Sidebar from "@/components/Sidebar";
import LoadingView from "@/components/LoadingView";
import ResultView from "@/components/ResultView";
import {
  ArrowRight,
  BookOpen,
  Globe2,
  Menu,
  PenLine,
  Search,
  ShieldCheck,
  Sparkles,
  AlertCircle,
  X,
} from "lucide-react";

const SUGGESTIONS = [
  "The future of solid-state batteries",
  "How do mRNA vaccines work?",
  "The economics of nuclear power",
  "Latest breakthroughs in quantum computing",
];

const FEATURES = [
  { icon: Search, title: "Search", text: "Finds recent, reliable sources across the web." },
  { icon: BookOpen, title: "Read", text: "Scrapes the most relevant pages for depth." },
  { icon: PenLine, title: "Write", text: "Drafts a structured, sourced report." },
  { icon: ShieldCheck, title: "Review", text: "An in-house critic scores and sharpens it." },
];

export default function Home() {
  const dispatch = useDispatch();
  const { status, error, pendingTopic, draft, hydrated } = useSelector((s) => s.research);
  const current = useSelector(selectCurrent);
  const [navOpen, setNavOpen] = useState(false);
  const [toast, setToast] = useState("");
  const toastTimer = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    return () => clearTimeout(toastTimer.current);
  }, []);

  function showToast(msg) {
    setToast(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 2600);
  }

  function submit(topic) {
    const t = (topic ?? draft).trim();
    if (!t || status === "loading") return;
    dispatch(runResearch(t));
  }

  const loading = status === "loading";
  const showResult = !loading && current && status !== "error";

  return (
    <div className="app-shell">
      <Sidebar open={navOpen} onClose={() => setNavOpen(false)} />

      <div className="main-col">
        <header className="topbar">
          <button
            className="icon-btn menu-btn"
            onClick={() => setNavOpen(true)}
            aria-label="Open menu"
          >
            <Menu size={20} />
          </button>
          <div className="topbar-crumb">
            <span className="topbar-brand">Research AI</span>
            <span className="crumb-sep">/</span>
            <span className="crumb-current">
              {loading ? "Researching…" : current && !error ? "Report" : "New research"}
            </span>
          </div>
          <button
            className="btn btn-primary btn-sm topbar-new"
            onClick={() => dispatch(startNew())}
          >
            <Sparkles size={14} /> New research
          </button>
        </header>

        <main className="content">
          {loading && <LoadingView topic={pendingTopic} />}

          {!loading && error && (
            <div className="error-card" role="alert">
              <div className="error-icon"><AlertCircle size={18} /></div>
              <div className="error-body">
                <strong>Research could not be completed</strong>
                <p>{error}</p>
              </div>
              <button className="icon-btn" onClick={() => dispatch(dismissError())} aria-label="Dismiss">
                <X size={16} />
              </button>
            </div>
          )}

          {showResult && <ResultView key={current.id} item={current} onToast={showToast} />}

          {!loading && !showResult && (
            <section className="hero">
              <div className="hero-badge">
                <span className="pulse-dot" /> Multi-agent research pipeline
              </div>
              <h1 className="hero-title">
                Deep research,
                <br />
                <em>beautifully distilled.</em>
              </h1>
              <p className="hero-sub">
                Ask a question. Four specialized agents search the web, read the sources, write a
                structured report, and subject it to a rigorous review — in one pass.
              </p>

              <form
                className="composer"
                onSubmit={(e) => {
                  e.preventDefault();
                  submit();
                }}
              >
                <div className="composer-input-row">
                  <Search size={18} className="composer-icon" />
                  <input
                    ref={inputRef}
                    type="text"
                    value={draft}
                    onChange={(e) => dispatch(setDraft(e.target.value))}
                    placeholder="What do you want to research?"
                    disabled={loading}
                    aria-label="Research topic"
                    autoFocus
                  />
                  <button
                    type="submit"
                    className="composer-submit"
                    disabled={!draft.trim() || loading}
                  >
                    Research <ArrowRight size={16} />
                  </button>
                </div>
              </form>

              <div className="suggestions">
                <span className="suggest-label">Try</span>
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    className="chip"
                    onClick={() => {
                      dispatch(setDraft(s));
                      dispatch(startNew());
                      inputRef.current?.focus();
                    }}
                  >
                    {s}
                  </button>
                ))}
              </div>

              <div className="feature-grid">
                {FEATURES.map((f, i) => {
                  const Icon = f.icon;
                  return (
                    <div className="feature" key={f.title}>
                      <div className="feature-top">
                        <span className="feature-icon"><Icon size={17} /></span>
                        <span className="feature-step">0{i + 1}</span>
                      </div>
                      <h3>{f.title}</h3>
                      <p>{f.text}</p>
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </main>

        <footer className="page-footer">
          <span><Globe2 size={13} /> Sources are cited in every report</span>
          <span>History is saved locally on this device</span>
        </footer>
      </div>

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}
