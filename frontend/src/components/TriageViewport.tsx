import React, { useState } from "react";
import {
  AlertTriangle,
  Bug,
  CheckCircle2,
  CheckSquare,
  Download,
  GitBranch,
  ListChecks,
  Square,
  Tag,
  Trash2,
} from "lucide-react";
import type { IssueCategory, IssueTriageResponse } from "../types/api";

interface Props {
  active: IssueTriageResponse | null;
  queue: IssueTriageResponse[];
  error: string | null;
  onSelect: (item: IssueTriageResponse) => void;
  onToggleResolved: (id: string) => void;
  onDelete: (id: string) => void;
  onClearAll: () => void;
}

export const TriageViewport: React.FC<Props> = ({
  active,
  queue,
  error,
  onSelect,
  onToggleResolved,
  onDelete,
  onClearAll,
}) => {
  const [filter, setFilter] = useState<"all" | IssueCategory>("all");

  const filteredQueue = filter === "all" ? queue : queue.filter((q) => q.category === filter);
  const resolvedCount = queue.filter((q) => q.resolved).length;
  const progressPct = queue.length > 0 ? Math.round((resolvedCount / queue.length) * 100) : 0;

  return (
    <main className="center-stage">
      {error && (
        <div className="error-banner">
          <AlertTriangle size={16} />
          <span>{error}</span>
        </div>
      )}

      <section className="panel">
        <div className="panel-header">
          <span>
            <Bug size={14} /> ACTIVE ISSUE ROUTING DECISION
          </span>
          {active && (
            <span
              className={`status-pill ${
                active.status === "confident" ? "pill-ok" : "pill-warn"
              }`}
            >
              {active.status === "confident" ? (
                <>
                  <CheckCircle2 size={13} /> CONFIDENT · {(active.confidence * 100).toFixed(1)}%
                </>
              ) : (
                <>
                  <AlertTriangle size={13} /> REVIEW NEEDED · {(active.confidence * 100).toFixed(1)}%
                </>
              )}
            </span>
          )}
        </div>

        {!active ? (
          <div className="empty-state">
            <GitBranch size={28} />
            <p>
              Paste a GitHub issue or click a Sample Issue on the left to route it into{" "}
              <strong>BUG / FEATURE / QUESTION / SUPPORT</strong> via ONNX CPU.
            </p>
          </div>
        ) : (
          <div>
            <div className={`hero-card hero-${active.category}`}>
              <div className={`cat-badge badge-${active.category}`}>
                {active.category.toUpperCase()}
              </div>
              <div className="hero-info">
                <h2>{active.title}</h2>
                <p>
                  <strong>{active.routing_team}</strong> · <code>{active.repo}</code> —{" "}
                  {active.recommended_action}
                </p>
                <div className="label-chips">
                  {active.suggested_labels.map((lbl) => (
                    <span key={lbl} className="gh-label">
                      {lbl}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="prob-grid">
              {active.probabilities.map((p) => (
                <div key={p.category} className="prob-card">
                  <div className="prob-head">
                    <span className={`lvl-txt txt-${p.category}`}>{p.category.toUpperCase()}</span>
                    <span>{p.percentage.toFixed(1)}%</span>
                  </div>
                  <div className="bar-track">
                    <div
                      className={`bar-fill fill-${p.category}`}
                      style={{ width: `${Math.max(2, p.percentage)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="keywords-section">
              <div className="sub-label">
                <Tag size={12} /> TOP TF-IDF SIGNAL TERMS (20K VOCABULARY)
              </div>
              <div className="keyword-chips">
                {active.signal_terms.length === 0 ? (
                  <span className="muted-tag">No vocabulary tokens matched.</span>
                ) : (
                  active.signal_terms.map((kw) => (
                    <span key={kw.term} className="kw-chip">
                      {kw.term} <em>{kw.weight.toFixed(2)}</em>
                    </span>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </section>

      <section className="panel queue-panel">
        <div className="panel-header">
          <span>
            <ListChecks size={14} /> ISSUE TRIAGE QUEUE ({queue.length} ISSUES · {progressPct}% TRIAGED)
          </span>
          <div className="queue-actions">
            <a href="/api/queue/csv" className="mini-btn" download>
              <Download size={12} /> Export CSV
            </a>
            <button className="mini-btn" onClick={onClearAll} disabled={queue.length === 0}>
              <Trash2 size={12} /> Clear
            </button>
          </div>
        </div>

        <div className="filter-bar">
          {(["all", "bug", "feature", "question", "support"] as const).map((lvl) => (
            <button
              key={lvl}
              className={`filter-pill ${filter === lvl ? "filter-active" : ""}`}
              onClick={() => setFilter(lvl)}
            >
              {lvl.toUpperCase()}
            </button>
          ))}
          <div className="progress-wrap">
            <div className="bar-track">
              <div className="bar-fill fill-support" style={{ width: `${progressPct}%` }} />
            </div>
          </div>
        </div>

        {filteredQueue.length === 0 ? (
          <div className="empty-compact">No issues in this queue view yet.</div>
        ) : (
          <div className="queue-list">
            {filteredQueue.map((item) => (
              <div
                key={item.id}
                className={`queue-row ${active?.id === item.id ? "row-selected" : ""} ${
                  item.resolved ? "row-done" : ""
                }`}
                onClick={() => onSelect(item)}
              >
                <button
                  className="check-btn"
                  title="Mark triaged"
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleResolved(item.id);
                  }}
                >
                  {item.resolved ? <CheckSquare size={16} className="green" /> : <Square size={16} />}
                </button>
                <span className={`mini-badge badge-${item.category}`}>
                  {item.category.toUpperCase()}
                </span>
                <div className="row-main">
                  <div className="row-task">{item.title}</div>
                  <div className="row-meta">
                    {item.repo} · {item.routing_team} · {(item.confidence * 100).toFixed(0)}% conf
                  </div>
                </div>
                <button
                  className="del-btn"
                  title="Delete issue"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(item.id);
                  }}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
};
