import React, { useRef } from "react";
import { FileSpreadsheet, GitPullRequest, Play, RotateCcw, Sliders, Sparkles } from "lucide-react";
import type { IssuePreset } from "../types/api";

interface Props {
  title: string;
  body: string;
  repo: string;
  confidenceThreshold: number;
  presets: IssuePreset[];
  loading: boolean;
  onTitleChange: (v: string) => void;
  onBodyChange: (v: string) => void;
  onRepoChange: (v: string) => void;
  onThresholdChange: (v: number) => void;
  onSelectPreset: (p: IssuePreset) => void;
  onSubmit: () => void;
  onReset: () => void;
  onUploadCsv: (file: File) => void;
}

export const ControlRail: React.FC<Props> = ({
  title,
  body,
  repo,
  confidenceThreshold,
  presets,
  loading,
  onTitleChange,
  onBodyChange,
  onRepoChange,
  onThresholdChange,
  onSelectPreset,
  onSubmit,
  onReset,
  onUploadCsv,
}) => {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const canSubmit = `${title} ${body}`.trim().length >= 5;

  return (
    <aside className="rail left-rail">
      <section className="panel">
        <div className="panel-header">
          <span>
            <GitPullRequest size={14} /> 1. NEW GITHUB ISSUE
          </span>
        </div>

        <label className="field-label">Issue Title *</label>
        <input
          className="text-input"
          type="text"
          placeholder="e.g., Crash when parsing empty JSON response..."
          value={title}
          onChange={(e) => onTitleChange(e.target.value)}
        />

        <label className="field-label">Issue Body / Description</label>
        <textarea
          className="textarea-input"
          rows={5}
          placeholder="Paste reproduction steps, feature idea, question, or setup logs..."
          value={body}
          onChange={(e) => onBodyChange(e.target.value)}
        />

        <label className="field-label">Repository / Component (Optional)</label>
        <input
          className="text-input"
          type="text"
          placeholder="e.g., core/api-client"
          value={repo}
          onChange={(e) => onRepoChange(e.target.value)}
        />

        <div className="btn-row">
          <button
            className="btn-primary"
            disabled={loading || !canSubmit}
            onClick={onSubmit}
          >
            <Play size={15} /> {loading ? "Routing..." : "Classify & Route Issue"}
          </button>
          <button className="btn-icon" title="Reset form" onClick={onReset}>
            <RotateCcw size={15} />
          </button>
        </div>
      </section>

      <section className="panel">
        <div className="panel-header">
          <span>
            <Sparkles size={14} /> 2. SAMPLE GITHUB ISSUES
          </span>
        </div>
        <div className="preset-grid">
          {presets.map((p) => (
            <button
              key={p.id}
              className="preset-btn"
              onClick={() => onSelectPreset(p)}
              disabled={loading}
            >
              <span>{p.label}</span>
              <em className="preset-cat">{p.repo}</em>
            </button>
          ))}
        </div>
      </section>

      <section className="panel">
        <div className="panel-header">
          <span>
            <Sliders size={14} /> 3. CONFIDENCE GUARD
          </span>
          <span className="accent-val">{Math.round(confidenceThreshold * 100)}%</span>
        </div>
        <input
          type="range"
          min={30}
          max={90}
          step={5}
          value={Math.round(confidenceThreshold * 100)}
          onChange={(e) => onThresholdChange(Number(e.target.value) / 100)}
          className="range-slider"
        />
        <div className="muted-tag" style={{ marginTop: 6 }}>
          Flags issues below {Math.round(confidenceThreshold * 100)}% as REVIEW NEEDED.
        </div>
      </section>

      <section className="panel">
        <div className="panel-header">
          <span>
            <FileSpreadsheet size={14} /> 4. BATCH CSV TRIAGE
          </span>
        </div>
        <input
          ref={fileRef}
          type="file"
          accept=".csv"
          style={{ display: "none" }}
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) {
              onUploadCsv(f);
              e.target.value = "";
            }
          }}
        />
        <button className="upload-box" onClick={() => fileRef.current?.click()} disabled={loading}>
          <FileSpreadsheet size={18} />
          <span>Upload issue CSV (title, body, repo)</span>
        </button>
      </section>
    </aside>
  );
};
