"use client";

import { useDispatch, useSelector } from "react-redux";
import {
  clearHistory,
  deleteResearch,
  selectResearch,
  startNew,
} from "@/lib/researchSlice";
import { relativeTime } from "@/lib/parse";
import { Plus, Trash2, X, Search, Sparkles } from "lucide-react";

export default function Sidebar({ open, onClose }) {
  const dispatch = useDispatch();
  const { history, currentId, status } = useSelector((s) => s.research);

  return (
    <>
      <div
        className={`sidebar-overlay ${open ? "is-open" : ""}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className={`sidebar ${open ? "is-open" : ""}`}>
        <div className="brand">
          <div className="brand-mark">
            <Sparkles size={17} strokeWidth={2.2} />
          </div>
          <div>
            <div className="brand-name">Research AI</div>
            <div className="brand-sub">Multi-agent analyst</div>
          </div>
          <button className="icon-btn sidebar-close" onClick={onClose} aria-label="Close menu">
            <X size={18} />
          </button>
        </div>

        <button
          className="new-btn"
          onClick={() => {
            dispatch(startNew());
            onClose();
          }}
        >
          <Plus size={17} />
          New research
        </button>

        <div className="sidebar-section">
          <div className="sidebar-label">
            <span>History</span>
            {history.length > 0 && <span className="count-pill">{history.length}</span>}
          </div>

          {history.length === 0 ? (
            <div className="history-empty">
              <Search size={16} />
              <p>Your completed research will appear here and stay saved on this device.</p>
            </div>
          ) : (
            <ul className="history-list">
              {history.map((item) => (
                <li key={item.id}>
                  <button
                    className={`history-item ${item.id === currentId ? "active" : ""}`}
                    onClick={() => {
                      dispatch(selectResearch(item.id));
                      onClose();
                    }}
                  >
                    <span className="history-topic">{item.topic}</span>
                    <span className="history-meta">{relativeTime(item.createdAt)}</span>
                  </button>
                  <button
                    className="history-delete"
                    aria-label={`Delete ${item.topic}`}
                    onClick={() => dispatch(deleteResearch(item.id))}
                  >
                    <Trash2 size={14} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="sidebar-footer">
          {history.length > 0 && (
            <button
              className="clear-btn"
              onClick={() => {
                if (window.confirm("Clear all saved research from this device?")) {
                  dispatch(clearHistory());
                }
              }}
            >
              Clear history
            </button>
          )}
          <p className="sidebar-note">
            {status === "loading"
              ? "Research in progress…"
              : "Stored locally in your browser."}
          </p>
        </div>
      </aside>
    </>
  );
}
