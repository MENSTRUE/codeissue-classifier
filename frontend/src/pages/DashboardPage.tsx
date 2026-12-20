import React, { useEffect, useState } from "react";
import { Cpu, GitPullRequest, ShieldCheck } from "lucide-react";
import { ControlRail } from "../components/ControlRail";
import { TelemetryRail } from "../components/TelemetryRail";
import { TriageViewport } from "../components/TriageViewport";
import {
  clearQueueApi,
  deleteQueueItem,
  fetchHealth,
  fetchMetrics,
  fetchPresets,
  fetchQueue,
  toggleQueueItem,
  triageCsvFile,
  triageIssue,
} from "../services/apiClient";
import type {
  HealthResponse,
  IssuePreset,
  IssueTriageResponse,
  MetricsPayload,
  QueueResponse,
} from "../types/api";

export const DashboardPage: React.FC = () => {
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [metrics, setMetrics] = useState<MetricsPayload | null>(null);
  const [presets, setPresets] = useState<IssuePreset[]>([]);
  const [queue, setQueue] = useState<IssueTriageResponse[]>([]);
  const [queueSummary, setQueueSummary] = useState<QueueResponse["summary"]>({
    bug: 0,
    feature: 0,
    question: 0,
    support: 0,
    resolved: 0,
  });

  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [repo, setRepo] = useState("");
  const [confidenceThreshold, setConfidenceThreshold] = useState(0.50);

  const [active, setActive] = useState<IssueTriageResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refreshQueue = async (selectId?: string) => {
    const q = await fetchQueue();
    setQueue(q.items);
    setQueueSummary(q.summary);
    if (selectId) {
      const found = q.items.find((i) => i.id === selectId);
      if (found) setActive(found);
    } else if (q.items.length > 0 && !active) {
      setActive(q.items[0]);
    }
  };

  useEffect(() => {
    Promise.all([fetchHealth(), fetchMetrics(), fetchPresets(), fetchQueue()])
      .then(([h, m, p, q]) => {
        setHealth(h);
        setMetrics(m);
        setPresets(p.presets);
        setQueue(q.items);
        setQueueSummary(q.summary);
        if (q.items.length > 0) setActive(q.items[0]);
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to initialize studio"));
  }, []);

  const handleTriage = async (t = title, b = body, r = repo) => {
    setError(null);
    setLoading(true);
    try {
      const res = await triageIssue({
        title: t,
        body: b,
        repo: r,
        confidence_threshold: confidenceThreshold,
      });
      setActive(res);
      await refreshQueue(res.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Issue triage failed");
    } finally {
      setLoading(false);
    }
  };

  const handleSelectPreset = (p: IssuePreset) => {
    setTitle(p.title);
    setBody(p.body);
    setRepo(p.repo);
    void handleTriage(p.title, p.body, p.repo);
  };

  const handleUploadCsv = async (file: File) => {
    setError(null);
    setLoading(true);
    try {
      const batch = await triageCsvFile(file, confidenceThreshold);
      await refreshQueue(batch.items[0]?.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "CSV batch triage failed");
    } finally {
      setLoading(false);
    }
  };

  const handleToggleResolved = async (id: string) => {
    const updated = await toggleQueueItem(id);
    await refreshQueue(active?.id === id ? updated.id : active?.id);
  };

  const handleDelete = async (id: string) => {
    await deleteQueueItem(id);
    const q = await fetchQueue();
    setQueue(q.items);
    setQueueSummary(q.summary);
    if (active?.id === id) setActive(q.items[0] ?? null);
  };

  const handleClearAll = async () => {
    await clearQueueApi();
    setQueue([]);
    setQueueSummary({ bug: 0, feature: 0, question: 0, support: 0, resolved: 0 });
    setActive(null);
  };

  const testM = metrics?.test_metrics?.test_metrics;
  const cpuMs = metrics?.onnx_validation?.median_ms_cpu;

  return (
    <div className="studio-shell">
      <header className="topbar">
        <div className="brand">
          <div className="brand-icon">
            <GitPullRequest size={18} />
          </div>
          <div>
            <h1>CodeIssue Classifier Studio</h1>
            <span className="brand-sub">DAY 66 · TF-IDF + LogisticRegression (ONNX CPU)</span>
          </div>
        </div>

        <div className="top-stats">
          <span>
            TEST MACRO-F1 <strong className="green">{testM ? testM.macro_f1.toFixed(4) : "0.7292"}</strong>
          </span>
          <span>
            BAL. ACC{" "}
            <strong className="cyan">
              {testM ? `${(testM.balanced_acc * 100).toFixed(1)}%` : "72.6%"}
            </strong>
          </span>
          <span>
            ONNX CPU <strong className="cyan">{cpuMs !== undefined ? `${cpuMs.toFixed(2)} ms` : "0.02 ms"}</strong>
          </span>
          <span className="privacy-tag">
            <ShieldCheck size={14} /> Zero Disk Retention
          </span>
        </div>

        <div className="top-badges">
          <span className="chip">
            <Cpu size={13} /> ONNX CPU
          </span>
          <span className={`chip ${health?.model_ready ? "chip-ready" : ""}`}>
            <span className="dot" /> {health?.model_ready ? "ONNX READY" : "LOADING"}
          </span>
        </div>
      </header>

      <div className="workbench-grid">
        <ControlRail
          title={title}
          body={body}
          repo={repo}
          confidenceThreshold={confidenceThreshold}
          presets={presets}
          loading={loading}
          onTitleChange={setTitle}
          onBodyChange={setBody}
          onRepoChange={setRepo}
          onThresholdChange={setConfidenceThreshold}
          onSelectPreset={handleSelectPreset}
          onSubmit={() => void handleTriage()}
          onReset={() => {
            setTitle("");
            setBody("");
            setRepo("");
            setError(null);
          }}
          onUploadCsv={(f) => void handleUploadCsv(f)}
        />

        <TriageViewport
          active={active}
          queue={queue}
          error={error}
          onSelect={(item) => setActive(item)}
          onToggleResolved={(id) => void handleToggleResolved(id)}
          onDelete={(id) => void handleDelete(id)}
          onClearAll={() => void handleClearAll()}
        />

        <TelemetryRail active={active} queueSummary={queueSummary} metrics={metrics} />
      </div>
    </div>
  );
};
