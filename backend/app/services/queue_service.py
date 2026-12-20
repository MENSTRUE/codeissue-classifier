from __future__ import annotations

import csv
import io
import uuid
from datetime import datetime, timezone
from typing import Any


class IssueTriageQueueService:
    """In-memory GitHub issue triage queue (zero disk persistence)."""

    def __init__(self, max_items: int = 250) -> None:
        self._items: list[dict[str, Any]] = []
        self._max_items = max_items

    def add(self, prediction: dict[str, Any]) -> dict[str, Any]:
        entry = {
            "id": uuid.uuid4().hex[:10],
            "timestamp": datetime.now(timezone.utc).strftime("%H:%M:%S"),
            **prediction,
        }
        self._items.insert(0, entry)
        if len(self._items) > self._max_items:
            self._items = self._items[: self._max_items]
        return entry

    def list_items(self) -> list[dict[str, Any]]:
        return sorted(self._items, key=lambda it: 1 if it.get("resolved") else 0)

    def toggle_resolved(self, item_id: str) -> dict[str, Any] | None:
        for item in self._items:
            if item["id"] == item_id:
                item["resolved"] = not bool(item["resolved"])
                return item
        return None

    def delete_item(self, item_id: str) -> bool:
        before = len(self._items)
        self._items = [it for it in self._items if it["id"] != item_id]
        return len(self._items) < before

    def clear(self) -> None:
        self._items.clear()

    def export_csv(self) -> str:
        buf = io.StringIO()
        writer = csv.writer(buf)
        writer.writerow(
            [
                "id",
                "timestamp",
                "resolved",
                "category",
                "confidence_pct",
                "status",
                "routing_team",
                "suggested_labels",
                "repo",
                "title",
                "total_latency_ms",
            ]
        )
        for item in self.list_items():
            writer.writerow(
                [
                    item["id"],
                    item["timestamp"],
                    item["resolved"],
                    item["category"].upper(),
                    round(float(item["confidence"]) * 100.0, 2),
                    item["status"],
                    item["routing_team"],
                    "|".join(item["suggested_labels"]),
                    item["repo"],
                    item["title"],
                    item["latency"]["total_ms"],
                ]
            )
        return buf.getvalue()


queue_service = IssueTriageQueueService()
