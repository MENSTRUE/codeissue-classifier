from __future__ import annotations

import csv
import io

from fastapi import APIRouter, File, Form, HTTPException, UploadFile
from fastapi.responses import PlainTextResponse

from app.inference.onnx_issue_classifier import get_classifier
from app.schemas.issue import (
    BatchIssueRequest,
    BatchIssueResponse,
    IssueTriageRequest,
    IssueTriageResponse,
)
from app.services.queue_service import queue_service

router = APIRouter(tags=["triage"])


@router.post("/triage", response_model=IssueTriageResponse)
def triage_single(req: IssueTriageRequest) -> IssueTriageResponse:
    clf = get_classifier()
    try:
        pred = clf.predict(
            title=req.title,
            body=req.body,
            repo=req.repo,
            confidence_threshold=req.confidence_threshold,
        )
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    entry = queue_service.add(pred)
    return IssueTriageResponse(**entry)


@router.post("/triage/batch", response_model=BatchIssueResponse)
def triage_batch(req: BatchIssueRequest) -> BatchIssueResponse:
    clf = get_classifier()
    added = []
    for item in req.items:
        pred = clf.predict(
            title=item.title,
            body=item.body,
            repo=item.repo,
            confidence_threshold=item.confidence_threshold,
        )
        added.append(IssueTriageResponse(**queue_service.add(pred)))
    return BatchIssueResponse(count=len(added), items=added)


@router.post("/triage/csv", response_model=BatchIssueResponse)
async def triage_csv_upload(
    file: UploadFile = File(...),
    confidence_threshold: float = Form(default=0.50),
) -> BatchIssueResponse:
    if not file.filename or not file.filename.lower().endswith(".csv"):
        raise HTTPException(status_code=400, detail="Please upload a valid .csv file.")

    raw = await file.read()
    if len(raw) > 2 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="CSV file exceeds 2 MB limit.")

    try:
        decoded = raw.decode("utf-8-sig")
    except UnicodeDecodeError as exc:
        raise HTTPException(status_code=400, detail="CSV must be UTF-8 encoded.") from exc

    reader = csv.DictReader(io.StringIO(decoded))
    if not reader.fieldnames:
        raise HTTPException(status_code=400, detail="CSV header row is missing.")

    cols = {c.lower().strip(): c for c in reader.fieldnames}
    title_col = next((cols[k] for k in ("title", "issue_title", "summary", "subject") if k in cols), None)
    body_col = next((cols[k] for k in ("body", "text", "description", "content", "issue_body") if k in cols), None)
    repo_col = next((cols[k] for k in ("repo", "repository", "component", "project") if k in cols), None)

    if title_col is None and body_col is None:
        raise HTTPException(
            status_code=400,
            detail="CSV must contain at least a 'title' or 'body'/'text' column.",
        )

    clf = get_classifier()
    added = []
    thresh = max(0.25, min(0.95, confidence_threshold))
    for i, row in enumerate(reader):
        if i >= 100:
            break
        t_txt = (row.get(title_col) or "").strip() if title_col else ""
        b_txt = (row.get(body_col) or "").strip() if body_col else ""
        r_txt = (row.get(repo_col) or "").strip() if repo_col else ""
        if len(f"{t_txt} {b_txt}".strip()) < 5:
            continue
        pred = clf.predict(
            title=t_txt,
            body=b_txt,
            repo=r_txt,
            confidence_threshold=thresh,
        )
        added.append(IssueTriageResponse(**queue_service.add(pred)))

    if not added:
        raise HTTPException(status_code=400, detail="No valid issue rows found in CSV.")

    return BatchIssueResponse(count=len(added), items=added)


@router.get("/queue")
def get_queue() -> dict[str, object]:
    items = queue_service.list_items()
    counts = {
        "bug": sum(1 for i in items if i["category"] == "bug"),
        "feature": sum(1 for i in items if i["category"] == "feature"),
        "question": sum(1 for i in items if i["category"] == "question"),
        "support": sum(1 for i in items if i["category"] == "support"),
        "resolved": sum(1 for i in items if i["resolved"]),
    }
    return {"count": len(items), "summary": counts, "items": items}


@router.patch("/queue/{item_id}/toggle", response_model=IssueTriageResponse)
def toggle_queue_item(item_id: str) -> IssueTriageResponse:
    updated = queue_service.toggle_resolved(item_id)
    if updated is None:
        raise HTTPException(status_code=404, detail="Queue item not found.")
    return IssueTriageResponse(**updated)


@router.delete("/queue/{item_id}")
def delete_queue_item(item_id: str) -> dict[str, str]:
    if not queue_service.delete_item(item_id):
        raise HTTPException(status_code=404, detail="Queue item not found.")
    return {"status": "deleted"}


@router.delete("/queue")
def clear_queue() -> dict[str, str]:
    queue_service.clear()
    return {"status": "cleared"}


@router.get("/queue/csv", response_class=PlainTextResponse)
def download_queue_csv() -> PlainTextResponse:
    return PlainTextResponse(
        content=queue_service.export_csv(),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=day66_codeissue_triage_queue.csv"},
    )
