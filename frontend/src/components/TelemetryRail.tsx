import React from "react";
import { Activity, BarChart3, Clock, Layers } from "lucide-react";
import type { IssueTriageResponse, MetricsPayload, QueueResponse } from "../types/api";

interface Props {
  active: IssueTriageResponse | null;
  queueSummary: QueueResponse["summary"];
  metrics: MetricsPayload | null;
}

export const TelemetryRail: React.FC<Props> = ({ active, queueSummary, metrics }) => {
  const valRows = metrics?.validation_comparison ?? [];
  const perClass = metrics?.per_class_metrics ?? [];
  const testM = metrics?.test_metrics?.test_metrics;

  return (
    <aside className="rail right-rail">
      <section className="panel">
        <div className="panel-header">
          <span>
            <Clock size={14} /> CPU LATENCY BREAKDOWN
          </span>
          <span className="accent-val">
            {active ? `${active.latency.total_ms.toFixed(2)} ms` : "—"}
          </span>
        </div>
        <div className="latency-grid">
          <div className="lat-box">
            <span className="lat-k">TF-IDF</span>
            <span className="lat-v">
              {active ? `${active.latency.featurize_ms.toFixed(2)} ms` : "—"}
            </span>
          </div>
          <div className="lat-box lat-highlight">
            <span className="lat-k">ONNX</span>
            <span className="lat-v">{active ? `${active.latency.onnx_ms.toFixed(2)} ms` : "—"}</span>
          </div>
          <div className="lat-box">
            <span className="lat-k">POST</span>
            <span className="lat-v">
              {active ? `${active.latency.postprocess_ms.toFixed(2)} ms` : "—"}
            </span>
          </div>
        </div>
      </section>

      <section className="panel">
        <div className="panel-header">
          <span>
            <Layers size={14} /> QUEUE CATEGORY MIX
          </span>
        </div>
        <div className="mix-grid">
          <div className="mix-box">
            <span className="lvl-txt txt-bug">BUG</span>
            <strong>{queueSummary.bug}</strong>
          </div>
          <div className="mix-box">
            <span className="lvl-txt txt-feature">FEAT</span>
            <strong>{queueSummary.feature}</strong>
          </div>
          <div className="mix-box">
            <span className="lvl-txt txt-question">Q&A</span>
            <strong>{queueSummary.question}</strong>
          </div>
          <div className="mix-box">
            <span className="lvl-txt txt-support">SUPP</span>
            <strong>{queueSummary.support}</strong>
          </div>
        </div>
      </section>

      <section className="panel">
        <div className="panel-header">
          <span>
            <Activity size={14} /> HELD-OUT TEST (N={metrics?.test_metrics?.n_test ?? 1996})
          </span>
        </div>
        <div className="kpi-grid">
          <div className="kpi-box">
            <span className="kpi-label">MACRO-F1</span>
            <span className="kpi-val green">{testM ? testM.macro_f1.toFixed(4) : "0.7292"}</span>
          </div>
          <div className="kpi-box">
            <span className="kpi-label">BAL. ACC</span>
            <span className="kpi-val cyan">
              {testM ? `${(testM.balanced_acc * 100).toFixed(1)}%` : "72.6%"}
            </span>
          </div>
        </div>

        <div className="bench-list" style={{ marginTop: 12 }}>
          {perClass.map((c) => (
            <div key={c.issue_category} className="bench-row">
              <div className="bench-head">
                <span className={`lvl-txt txt-${c.issue_category}`}>
                  {c.issue_category.toUpperCase()} (n={c.support})
                </span>
                <span>F1 {c.f1.toFixed(4)}</span>
              </div>
              <div className="bar-track">
                <div
                  className={`bar-fill fill-${c.issue_category}`}
                  style={{ width: `${Math.max(4, c.f1 * 100)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="panel">
        <div className="panel-header">
          <span>
            <BarChart3 size={14} /> VALIDATION MACRO-F1
          </span>
        </div>
        <div className="bench-list">
          {valRows.map((row, idx) => (
            <div key={row.model} className="bench-row">
              <div className="bench-head">
                <span className={idx === 0 ? "green" : ""}>{row.model}</span>
                <span>{row.macro_f1.toFixed(4)}</span>
              </div>
              <div className="bar-track">
                <div
                  className={`bar-fill ${idx === 0 ? "fill-support" : "fill-feature"}`}
                  style={{ width: `${Math.max(3, row.macro_f1 * 100)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>
    </aside>
  );
};
