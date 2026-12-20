import type {
  HealthResponse,
  IssuePreset,
  IssueTriageResponse,
  MetricsPayload,
  QueueResponse,
} from "../types/api";

async function parseJson<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let detail = `HTTP ${res.status}`;
    try {
      const err = await res.json();
      if (err?.detail) detail = String(err.detail);
    } catch {
      // ignore non-json error body
    }
    throw new Error(detail);
  }
  return (await res.json()) as T;
}

export async function fetchHealth(): Promise<HealthResponse> {
  return parseJson<HealthResponse>(await fetch("/api/health"));
}

export async function fetchMetrics(): Promise<MetricsPayload> {
  return parseJson<MetricsPayload>(await fetch("/api/metrics"));
}

export async function fetchPresets(): Promise<{ presets: IssuePreset[] }> {
  return parseJson<{ presets: IssuePreset[] }>(await fetch("/api/presets"));
}

export async function fetchQueue(): Promise<QueueResponse> {
  return parseJson<QueueResponse>(await fetch("/api/queue"));
}

export async function triageIssue(payload: {
  title: string;
  body: string;
  repo: string;
  confidence_threshold: number;
}): Promise<IssueTriageResponse> {
  const res = await fetch("/api/triage", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return parseJson<IssueTriageResponse>(res);
}

export async function triageCsvFile(
  file: File,
  confidenceThreshold: number
): Promise<{ count: number; items: IssueTriageResponse[] }> {
  const form = new FormData();
  form.append("file", file);
  form.append("confidence_threshold", String(confidenceThreshold));
  const res = await fetch("/api/triage/csv", {
    method: "POST",
    body: form,
  });
  return parseJson<{ count: number; items: IssueTriageResponse[] }>(res);
}

export async function toggleQueueItem(id: string): Promise<IssueTriageResponse> {
  const res = await fetch(`/api/queue/${id}/toggle`, { method: "PATCH" });
  return parseJson<IssueTriageResponse>(res);
}

export async function deleteQueueItem(id: string): Promise<void> {
  const res = await fetch(`/api/queue/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error("Failed to remove issue");
}

export async function clearQueueApi(): Promise<void> {
  const res = await fetch("/api/queue", { method: "DELETE" });
  if (!res.ok) throw new Error("Failed to clear queue");
}
