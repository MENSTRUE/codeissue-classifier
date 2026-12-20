export type IssueCategory = "bug" | "feature" | "question" | "support";

export interface ProbabilityItem {
  category: IssueCategory;
  probability: number;
  percentage: number;
}

export interface SignalTerm {
  term: string;
  weight: number;
}

export interface LatencyBreakdown {
  featurize_ms: number;
  onnx_ms: number;
  postprocess_ms: number;
  total_ms: number;
}

export interface IssueTriageResponse {
  id: string;
  timestamp: string;
  title: string;
  body_preview: string;
  repo: string;
  category: IssueCategory;
  category_label: string;
  routing_team: string;
  suggested_labels: string[];
  recommended_action: string;
  confidence: number;
  status: "confident" | "review_needed";
  confidence_threshold: number;
  resolved: boolean;
  probabilities: ProbabilityItem[];
  signal_terms: SignalTerm[];
  latency: LatencyBreakdown;
}

export interface IssuePreset {
  id: string;
  label: string;
  title: string;
  body: string;
  repo: string;
}

export interface HealthResponse {
  status: "ok" | "degraded";
  model_ready: boolean;
  champion_model: string;
  tfidf_dim: number;
  classes: string[];
  onnx_file: string;
  featurizer_file: string;
}

export interface QueueResponse {
  count: number;
  summary: {
    bug: number;
    feature: number;
    question: number;
    support: number;
    resolved: number;
  };
  items: IssueTriageResponse[];
}

export interface ValidationRow {
  model: string;
  is_trainable: boolean;
  macro_f1: number;
  balanced_acc: number;
  accuracy: number;
}

export interface PerClassRow {
  issue_category: string;
  precision: number;
  recall: number;
  f1: number;
  support: number;
}

export interface MetricsPayload {
  validation_comparison: ValidationRow[];
  test_metrics?: {
    n_test?: number;
    champion_model?: string;
    test_metrics?: {
      macro_f1: number;
      balanced_acc: number;
      accuracy: number;
    };
  };
  per_class_metrics: PerClassRow[];
  onnx_validation?: {
    median_ms_cpu?: number;
    max_abs_diff?: number;
    passed?: boolean;
  };
}
