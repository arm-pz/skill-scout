from __future__ import annotations

import json
from datetime import datetime, timezone

from .config import settings

USAGE_FILE = settings.logs_dir / "usage.jsonl"


def log_usage(record: dict) -> None:
    settings.logs_dir.mkdir(parents=True, exist_ok=True)
    record = {"ts": datetime.now(timezone.utc).isoformat(), **record}
    with open(USAGE_FILE, "a", encoding="utf-8") as f:
        f.write(json.dumps(record) + "\n")


def summarise() -> None:
    if not USAGE_FILE.exists():
        print("No usage logged yet.")
        return
    rows = [json.loads(line) for line in USAGE_FILE.read_text(encoding="utf-8").splitlines() if line]
    asks = [r for r in rows if r["kind"] == "ask"]
    total_cost = sum(r.get("cost_usd", 0) for r in rows)
    print(f"Calls logged:      {len(rows)}")
    print(f"ask calls:         {len(asks)}")
    print(f"Input tokens:      {sum(r.get('input_tokens', 0) for r in asks)}")
    print(f"Output tokens:     {sum(r.get('output_tokens', 0) for r in asks)}")
    print(f"Total cost (USD):  {total_cost:.6f}")
    if asks:
        print(f"Avg cost per ask:  {sum(r['cost_usd'] for r in asks) / len(asks):.6f}")
