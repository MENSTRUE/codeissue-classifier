from __future__ import annotations

from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_health_endpoint() -> None:
    res = client.get("/api/health")
    assert res.status_code == 200
    body = res.json()
    assert body["status"] == "ok"
    assert body["model_ready"] is True
    assert set(body["classes"]) == {"bug", "feature", "question", "support"}


def test_metrics_and_presets_endpoints() -> None:
    m = client.get("/api/metrics")
    assert m.status_code == 200
    m_data = m.json()
    assert m_data["test_metrics"]["champion_model"] == "tfidf_logreg"
    assert len(m_data["validation_comparison"]) >= 4

    p = client.get("/api/presets")
    assert p.status_code == 200
    assert len(p.json()["presets"]) >= 4


def test_triage_single_issue_returns_valid_category_and_latency() -> None:
    client.delete("/api/queue")
    res = client.post(
        "/api/triage",
        json={
            "title": "Crash with NullPointerException on empty JSON",
            "body": "App crashes immediately when calling API with empty payload.",
            "repo": "core/api",
            "confidence_threshold": 0.45,
        },
    )
    assert res.status_code == 200
    data = res.json()
    assert data["category"] in {"bug", "feature", "question", "support"}
    assert len(data["probabilities"]) == 4
    assert len(data["suggested_labels"]) >= 1
    assert data["latency"]["total_ms"] >= 0


def test_queue_toggle_and_csv_export() -> None:
    client.delete("/api/queue")
    r1 = client.post(
        "/api/triage",
        json={"title": "Add dark mode toggle", "body": "Feature request for dark theme in settings."},
    ).json()

    toggled = client.patch(f"/api/queue/{r1['id']}/toggle")
    assert toggled.status_code == 200
    assert toggled.json()["resolved"] is True

    csv_res = client.get("/api/queue/csv")
    assert csv_res.status_code == 200
    assert "routing_team" in csv_res.text
    assert len(csv_res.text.strip().splitlines()) == 2


def test_csv_batch_upload_endpoint() -> None:
    client.delete("/api/queue")
    csv_body = (
        "title,body,repo\n"
        "App crashes on login,NullPointerException after clicking submit,auth/web\n"
        "How to use custom hook,Question about passing parameters in React,docs/ui\n"
    )
    res = client.post(
        "/api/triage/csv",
        files={"file": ("issues.csv", csv_body.encode("utf-8"), "text/csv")},
        data={"confidence_threshold": "0.45"},
    )
    assert res.status_code == 200
    assert res.json()["count"] == 2
