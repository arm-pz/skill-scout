from __future__ import annotations

import json
import sys
from datetime import datetime
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))

from skill_scout.search import search  # noqa: E402

cases = yaml.safe_load((ROOT / "evals" / "cases.yaml").read_text(encoding="utf-8"))["cases"]

rows, hit1, hit3, rr_total = [], 0, 0, 0.0
for case in cases:
    names = [h["skill"] for h in search(case["query"], k=5)]
    rank = names.index(case["expected"]) + 1 if case["expected"] in names else None
    hit1 += rank == 1
    hit3 += rank is not None and rank <= 3
    rr_total += 1 / rank if rank else 0
    rows.append({**case, "rank": rank, "top5": names})
    print(f"{'PASS' if rank == 1 else 'MISS' if rank is None else f'#{rank} '}  {case['query']}  -> {names[:3]}")

n = len(cases)
summary = {"cases": n, "hit@1": round(hit1 / n, 3), "hit@3": round(hit3 / n, 3), "mrr": round(rr_total / n, 3)}
print("\n", summary)

out_dir = ROOT / "evals" / "results"
out_dir.mkdir(parents=True, exist_ok=True)
out = out_dir / f"{datetime.now():%Y%m%d-%H%M}.json"
out.write_text(json.dumps({"summary": summary, "rows": rows}, indent=2), encoding="utf-8")
print("saved", out.relative_to(ROOT))
