from __future__ import annotations

import re
import shutil
import subprocess
from pathlib import Path

import yaml
from langchain_core.documents import Document
from langchain_text_splitters import RecursiveCharacterTextSplitter

from .config import settings
from .fetch import load_sources
from .store import get_store
from .usage import log_usage

FRONTMATTER = re.compile(r"^---\s*\n(.*?)\n---\s*\n?(.*)$", re.DOTALL)


def parse_skill(path: Path) -> tuple[dict, str]:
    text = path.read_text(encoding="utf-8", errors="replace")
    match = FRONTMATTER.match(text)
    if not match:
        return {}, text
    try:
        meta = yaml.safe_load(match.group(1)) or {}
    except yaml.YAMLError:
        meta = {}
    return meta, match.group(2)


def _git(repo_dir: Path, *args: str) -> str:
    out = subprocess.run(["git", "-C", str(repo_dir), *args], capture_output=True, text=True)
    return out.stdout.strip()


def collect_documents() -> tuple[list[Document], list[str]]:
    patterns = load_sources().get("include", ["**/SKILL.md"])
    splitter = RecursiveCharacterTextSplitter(chunk_size=1200, chunk_overlap=150)
    docs: list[Document] = []
    ids: list[str] = []

    for repo_dir in sorted(p for p in settings.repos_dir.iterdir() if p.is_dir()):
        url = _git(repo_dir, "remote", "get-url", "origin").removesuffix(".git")
        branch = _git(repo_dir, "rev-parse", "--abbrev-ref", "HEAD") or "main"

        for pattern in patterns:
            for path in sorted(repo_dir.glob(pattern)):
                if ".git" in path.parts:
                    continue
                meta, body = parse_skill(path)
                rel = path.relative_to(repo_dir).as_posix()
                name = str(meta.get("name") or path.parent.name)
                description = " ".join(str(meta.get("description", "")).split())
                base = {
                    "skill": name,
                    "repo": repo_dir.name,
                    "path": rel,
                    "url": f"{url}/blob/{branch}/{rel}",
                }
                key = f"{repo_dir.name}:{rel}"

                docs.append(Document(
                    page_content=f"Skill: {name}\n{description}",
                    metadata={**base, "chunk": "summary"},
                ))
                ids.append(f"{key}#summary")

                for i, chunk in enumerate(splitter.split_text(body)):
                    docs.append(Document(
                        page_content=f"Skill: {name}\n{chunk}",
                        metadata={**base, "chunk": f"body-{i}"},
                    ))
                    ids.append(f"{key}#{i}")
    return docs, ids


def ingest() -> None:
    docs, ids = collect_documents()
    if not docs:
        raise SystemExit("No files found. Run `fetch` first and check sources.yaml.")

    if settings.chroma_dir.exists():
        shutil.rmtree(settings.chroma_dir)   # full rebuild keeps the index simple
    store = get_store()

    batch = 64
    for start in range(0, len(docs), batch):
        store.add_documents(docs[start:start + batch], ids=ids[start:start + batch])

    # Titan embeddings don't return a token count here, so estimate: ~4 characters per token.
    approx_tokens = sum(len(d.page_content) for d in docs) // 4
    cost = approx_tokens / 1000 * settings.price_embed_per_1k
    log_usage({"kind": "ingest", "chunks": len(docs), "approx_tokens": approx_tokens,
               "cost_usd": round(cost, 6)})

    skills = {d.metadata["skill"] for d in docs}
    print(f"Indexed {len(skills)} skills as {len(docs)} chunks "
          f"(~{approx_tokens} tokens, ~${cost:.6f}).")
