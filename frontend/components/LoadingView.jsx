"use client";

import { useEffect, useState } from "react";
import { Loader2, Search, BookOpen, PenLine, ShieldCheck } from "lucide-react";

const STEPS = [
  { label: "Search agent", desc: "Scanning the web for reliable sources", icon: Search, until: 20 },
  { label: "Reader agent", desc: "Scraping and reading the best pages", icon: BookOpen, until: 42 },
  { label: "Writer", desc: "Drafting a structured research report", icon: PenLine, until: 78 },
  { label: "Critic", desc: "Reviewing and scoring the report", icon: ShieldCheck, until: Infinity },
];

export default function LoadingView({ topic }) {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const start = Date.now();
    const id = setInterval(() => setElapsed((Date.now() - start) / 1000), 500);
    return () => clearInterval(id);
  }, [topic]);

  const activeIdx = STEPS.findIndex((s) => elapsed < s.until);
  const idx = activeIdx === -1 ? STEPS.length - 1 : activeIdx;
  const progress = Math.min(94, 6 + (1 - Math.exp(-elapsed / 45)) * 92);
  const mins = Math.floor(elapsed / 60);
  const secs = Math.floor(elapsed % 60);

  return (
    <div className="working">
      <div className="working-card">
        <div className="eyebrow"><Loader2 size={13} className="spin" /> In progress</div>
        <h1 className="working-title">{topic}</h1>
        <p className="working-sub">
          Our agents are researching this topic end to end. This usually takes a minute or two.
        </p>

        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${progress}%` }} />
        </div>
        <div className="progress-meta">
          <span>
            {mins > 0 ? `${mins}m ${secs}s` : `${secs}s`} elapsed
          </span>
          <span>{Math.round(progress)}%</span>
        </div>

        <ol className="steps">
          {STEPS.map((step, i) => {
            const Icon = step.icon;
            const state = i < idx ? "done" : i === idx ? "active" : "todo";
            return (
              <li key={step.label} className={`step ${state}`}>
                <span className="step-icon">
                  {state === "active" ? (
                    <Loader2 size={16} className="spin" />
                  ) : (
                    <Icon size={16} />
                  )}
                </span>
                <span>
                  <span className="step-label">{step.label}</span>
                  <span className="step-desc">{step.desc}</span>
                </span>
              </li>
            );
          })}
        </ol>
      </div>

      <div className="skeleton-card" aria-hidden="true">
        <div className="sk sk-title" />
        <div className="sk sk-line" />
        <div className="sk sk-line short" />
        <div className="sk sk-line" />
        <div className="sk sk-line" />
        <div className="sk sk-line short" />
      </div>
    </div>
  );
}
