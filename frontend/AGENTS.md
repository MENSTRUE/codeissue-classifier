# Frontend AGENTS.md — Day 66: CodeIssue Classifier Studio

## Scope
React 18 + TypeScript + Vite 3-column GitHub Issue Triage Studio (`ControlRail`, `TriageViewport`, `TelemetryRail`) backed exclusively by live FastAPI + ONNX CPU endpoints.

## Rules
- Never mock issue classifications; always call `/api/triage` or `/api/triage/csv`.
- Build with `npm run build` before serving via FastAPI at `http://localhost:8000`.
