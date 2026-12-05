from __future__ import annotations

from .store import get_store


def search(query: str, k: int = 5, fetch: int = 20) -> list[dict]:
    hits = get_store().similarity_search_with_score(query, k=fetch)

    best: dict[str, tuple] = {}
    for doc, distance in hits:          # cosine distance: lower is closer
        name = doc.metadata["skill"]
        if name not in best or distance < best[name][1]:
            best[name] = (doc, distance)

    ranked = sorted(best.values(), key=lambda item: item[1])[:k]
    return [
        {
            "skill": doc.metadata["skill"],
            "repo": doc.metadata["repo"],
            "url": doc.metadata["url"],
            "distance": round(distance, 4),
            "text": doc.page_content,
        }
        for doc, distance in ranked
    ]
