"""OpenUI Lang answers for the web UI.

Two ways to answer:
- `build_openui(question, hits)`: no model call. Turns search hits straight into
  OpenUI Lang skill cards. Compare tables and step lists need the model, since
  search alone can't say what each skill takes in or how they chain.
- `stream_openui(question)`: asks the chat model on Bedrock to answer in OpenUI Lang,
  using the system prompt generated from the web component library
  (prompts/openui_system.txt, written by `npm run prompt` in web/).
"""
from __future__ import annotations

import json
import re
from collections.abc import Iterator
from pathlib import Path

from .config import settings

PROMPT_FILE = Path(__file__).resolve().parent / "prompts" / "openui_system.txt"

# Cosine distance cut-offs for the fit badge in search-only answers.
# First guesses: tune them against evals/run_eval.py results.
STRONG_BELOW = 0.45
PARTIAL_BELOW = 0.65

GITHUB_BLOB = re.compile(r"^https://github\.com/([^/]+)/([^/]+)/blob/[^/]+/(.+)$")


def s(value: object) -> str:
    """An OpenUI Lang string literal. JSON string escaping is valid OpenUI Lang."""
    return json.dumps(str(value), ensure_ascii=False)


def fit_for(distance: float) -> str:
    if distance < STRONG_BELOW:
        return "strong"
    if distance < PARTIAL_BELOW:
        return "partial"
    return "none"


def install_command(url: str, skill: str) -> str:
    """npx skills add owner/repo, with --skill when the SKILL.md sits in skills/<name>/."""
    m = GITHUB_BLOB.match(url)
    if not m:
        return ""
    owner, repo, path = m.groups()
    cmd = f"npx skills add {owner}/{repo}"
    if path.startswith("skills/"):
        cmd += f" --skill {skill}"
    return cmd


def repo_slug(url: str, fallback: str) -> str:
    m = GITHUB_BLOB.match(url)
    return f"{m.group(1)}/{m.group(2)}" if m else fallback


def first_sentences(text: str, limit: int = 220) -> str:
    text = " ".join(text.split())
    if text.lower().startswith("skill:"):
        text = text.split(" ", 2)[-1] if text.count(" ") >= 2 else ""
    if len(text) <= limit:
        return text
    cut = text[:limit]
    stop = cut.rfind(". ")
    return (cut[: stop + 1] if stop > 80 else cut.rstrip() + "...")


def describe(hits: list[dict]) -> dict[str, str]:
    """Each skill's frontmatter description, from its summary chunk in the index."""
    if not hits:
        return {}
    from .store import get_store

    store = get_store()
    out: dict[str, str] = {}
    for h in hits:
        got = store.get(where={"$and": [{"skill": h["skill"]}, {"chunk": "summary"}]}, limit=1)
        docs = got.get("documents") or []
        if docs:
            body = docs[0].split("\n", 1)[1] if "\n" in docs[0] else ""
            out[h["skill"]] = body
    return out


def build_openui(question: str, hits: list[dict], descriptions: dict[str, str] | None = None) -> str:
    """Search hits as OpenUI Lang, with no model call. Only skills the search returned appear."""
    descriptions = descriptions or {}
    fitting = [h for h in hits if fit_for(h["distance"]) != "none"][:3]

    if not fitting:
        return "\n".join([
            f"root = Scout({s(question)}, [nomatch])",
            f"nomatch = NoMatch({s('Nothing in the catalog is close enough. Try naming the tool or the result you want, e.g. review a pull request.')})",
        ]) + "\n"

    best = fitting[0]
    blocks = ["answer", "matches"]
    lines = [
        f"root = Scout({s(question)}, [{', '.join(blocks)}])",
        "answer = Answer(" + s(
            f"The closest match is {best['skill']}. These come straight from search, "
            "ranked by how close each SKILL.md is to your task."
        ) + ")",
        f"matches = Matches({s('Top matches')}, [{', '.join(f'c{i + 1}' for i in range(len(fitting)))}])",
    ]

    for i, h in enumerate(fitting, 1):
        name = h["skill"]
        url = h["url"]
        repo = repo_slug(url, h.get("repo", ""))
        fit = fit_for(h["distance"])
        desc = first_sentences(descriptions.get(name) or h.get("text", ""))
        install = install_command(url, name)
        why = f"Its SKILL.md is the {'closest' if i == 1 else 'next closest'} match to your task (distance {h['distance']})."
        best_flag = ", [], true" if i == 1 else ""
        lines.append(
            f"c{i} = SkillCard({s(name)}, {s(repo)}, {s(fit)}, {s(why)}, {s(desc)}, {s(install)}, {s(url)}{best_flag})"
        )
    return "\n".join(lines) + "\n"


def search_openui(question: str, k: int = 5) -> str:
    from .search import search

    hits = search(question, k=k)
    return build_openui(question, hits, describe(hits))


def _context(hits: list[dict], descriptions: dict[str, str]) -> str:
    parts = []
    for i, h in enumerate(hits, 1):
        repo = repo_slug(h["url"], h.get("repo", ""))
        parts.append(
            f"[{i}] skill: {h['skill']}\n"
            f"repo: {repo}\n"
            f"url: {h['url']}\n"
            f"install: {install_command(h['url'], h['skill'])}\n"
            f"distance: {h['distance']}\n"
            f"description: {descriptions.get(h['skill'], '')}\n"
            f"excerpt: {h['text']}"
        )
    return "\n\n".join(parts)


def stream_openui(question: str) -> Iterator[str]:
    """Stream the model's OpenUI Lang answer. Needs CHAT_MODEL_ID and AWS access (see docs/PLAN.md)."""
    if not settings.chat_model_id:
        raise SystemExit("Set CHAT_MODEL_ID in .env (Step 3.4).")
    if not PROMPT_FILE.exists():
        raise SystemExit("Missing prompts/openui_system.txt. Run `npm run prompt` in web/.")

    from langchain_aws import ChatBedrockConverse
    from langchain_core.messages import HumanMessage, SystemMessage

    from .answer import _callbacks
    from .search import search
    from .usage import log_usage

    hits = search(question, k=5)
    context = _context(hits, describe(hits))
    llm = ChatBedrockConverse(
        model=settings.chat_model_id,
        region_name=settings.aws_region,
        credentials_profile_name=settings.aws_profile,
        temperature=0,
        max_tokens=1500,
    )
    messages = [
        SystemMessage(PROMPT_FILE.read_text(encoding="utf-8")),
        HumanMessage(f"Task: {question}\n\nRetrieved skills:\n{context}"),
    ]

    tokens_in = tokens_out = 0
    for chunk in llm.stream(messages, config={"callbacks": _callbacks(), "run_name": "skill-scout-ask-ui"}):
        usage = getattr(chunk, "usage_metadata", None) or {}
        tokens_in += usage.get("input_tokens", 0)
        tokens_out += usage.get("output_tokens", 0)
        text = chunk.content if isinstance(chunk.content, str) else "".join(
            part.get("text", "") for part in chunk.content if isinstance(part, dict)
        )
        if text:
            yield text

    cost = tokens_in / 1000 * settings.price_in_per_1k + tokens_out / 1000 * settings.price_out_per_1k
    log_usage({
        "kind": "ask",
        "format": "openui",
        "question": question,
        "skills_retrieved": [h["skill"] for h in hits],
        "input_tokens": tokens_in,
        "output_tokens": tokens_out,
        "cost_usd": round(cost, 6),
    })
