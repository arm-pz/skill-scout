# skill-scout: plan and implementation guide

A search assistant for the skillsmith.tech catalog. You describe a task in plain words ("I need to review a PR before merging") and skill-scout finds the matching skills, then answers with which one to use and a link to its SKILL.md.

Built over one weekend, from a machine with nothing installed. Windows (PowerShell) is the main path; macOS commands are given where they differ.

## What it proves (and why it matters for the Deloitte role)

| Posting asks for | Where it shows up in skill-scout |
| --- | --- |
| Cloud AI service (Bedrock) | Titan embeddings and a Claude model, both called through Bedrock |
| RAG pipeline, vector database | Skills are chunked, embedded and stored in Chroma, then retrieved for each question |
| Python, LangChain | The whole project is Python, and the answer chain is LangChain |
| Evaluations | A test set of task-to-skill pairs, scored hit@1, hit@3 and MRR |
| LangFuse / observability | Every `ask` is traced in LangFuse |
| Token and cloud cost ownership | Every call logs tokens and cost, plus an AWS budget alert |

Add it to the resume only once it runs and the eval numbers are real.

## The shape of it

```
sources.yaml ──> fetch (git clone) ──> data/repos/*
                                           │
                                           ▼
                         ingest: find SKILL.md, parse frontmatter, chunk
                                           │
                              Bedrock Titan embeddings
                                           ▼
                                 Chroma (data/chroma)
                                           │
   question ──> search (top chunks, one hit per skill) ──> ask: Claude on Bedrock via LangChain
                                           │                         │
                                     evals/run_eval.py        LangFuse trace + logs/usage.jsonl
```

## Weekend schedule

| When | Step | Done when |
| --- | --- | --- |
| Day 1, morning | Steps 1–4: install tools, AWS account set up, Bedrock access, LangFuse account | `smoke_test.py` prints OK for embeddings and chat |
| Day 1, afternoon | Steps 5–8: repo, code, fetch, ingest | `search "review a pull request"` returns sensible skills |
| Day 2, morning | Step 9: the `ask` command with tracing and cost logs | An answer appears in the terminal and a trace appears in LangFuse |
| Day 2, afternoon | Steps 10–11: evals, README, push to GitHub | Eval scores saved, repo public |

Keep Day 1 small. If it runs over, cut the number of repos in `sources.yaml`, not the evals.

---

## Step 1: Install the tools

### Windows

Open **PowerShell** (not as admin) and run:

```powershell
winget install --id Python.Python.3.12 -e
winget install --id Git.Git -e
winget install --id Microsoft.VisualStudioCode -e
winget install --id Amazon.AWSCLI -e
winget install --id GitHub.cli -e
```

Close PowerShell and open a new one so the new commands are on your PATH. Check:

```powershell
python --version      # Python 3.12.x
git --version
aws --version         # aws-cli/2.x
gh --version
```

If `python` opens the Microsoft Store instead, go to **Settings > Apps > Advanced app settings > App execution aliases** and turn off the two `python` aliases, then open a new PowerShell.

Let PowerShell run the virtual-environment activation script (one time):

```powershell
Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
```

In VS Code, install the **Python** extension (Ctrl+Shift+X, search "Python", by Microsoft).

### macOS

```bash
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
brew install python@3.12 git awscli gh
brew install --cask visual-studio-code
```

## Step 2: Set up AWS (account, budget, user)

### 2.1 Account

If you don't have a personal AWS account, sign up at aws.amazon.com. Use a personal account for this, not one tied to a past employer.

### 2.2 Budget alert, before anything else

This is your FinOps story, so set it up first.

1. Console > **Billing and Cost Management > Budgets > Create budget**.
2. Pick **Monthly cost budget**, amount **5 USD**, and your email address.
3. Create it. You'll get an email at 85% and 100% of actual spend.

### 2.3 Region

Use **us-east-1 (N. Virginia)** for this project. It has the widest Bedrock model choice. You can move later; the region is one line in `.env`.

### 2.4 IAM user for the project

1. Console > **IAM > Users > Create user**, name it `skill-scout-dev`. Don't give it console access.
2. On permissions, choose **Attach policies directly > Create policy**, switch to **JSON** and paste:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "bedrock:InvokeModel",
        "bedrock:InvokeModelWithResponseStream",
        "bedrock:ListFoundationModels",
        "bedrock:ListInferenceProfiles",
        "bedrock:GetInferenceProfile"
      ],
      "Resource": "*"
    }
  ]
}
```

3. Name the policy `skill-scout-bedrock-invoke`, attach it to the user and finish.
4. Open the user > **Security credentials > Create access key > Command Line Interface (CLI)**. Copy both keys now; the secret is shown once.

Store them in a named profile:

```powershell
aws configure --profile skill-scout
# AWS Access Key ID:     <paste>
# AWS Secret Access Key: <paste>
# Default region name:   us-east-1
# Default output format: json
```

Check it:

```powershell
aws sts get-caller-identity --profile skill-scout
```

You should see your account ID and the `skill-scout-dev` user.

## Step 3: Turn on the Bedrock models

Do this signed in to the console as your admin user, in **us-east-1**.

1. Open **Amazon Bedrock > Model catalog**.
2. Find **Titan Text Embeddings V2**. Its model ID is `amazon.titan-embed-text-v2:0`.
3. Find a **Claude Haiku** model (small, cheap, fast, and enough for this job). If Bedrock asks for access or for Anthropic's one-time use-case form, fill it in; approval is usually quick.
4. On the Claude model's page, copy the ID you're told to call it with. For newer Claude models this is usually a **cross-region inference profile ID** that starts with `us.` or `global.`, not the bare model ID. Calling the bare ID in that case fails with "on-demand throughput isn't supported".
5. Open **aws.amazon.com/bedrock/pricing**, find your Claude model and Titan Embeddings V2 for us-east-1, and note the price per 1,000 input and output tokens. These go in `.env` so the cost log uses real numbers.

## Step 4: Set up LangFuse

1. Sign up at **cloud.langfuse.com**. The free tier is enough. Pick the EU or US region; remember which.
2. Create an organisation, then a project called `skill-scout`.
3. Project **Settings > API Keys > Create new API keys**. Copy the public key (`pk-lf-...`) and secret key (`sk-lf-...`).
4. Host: `https://cloud.langfuse.com` for EU, or `https://us.cloud.langfuse.com` for US.

---

## Step 5: Create the repo

```powershell
mkdir $HOME\code\skill-scout
cd $HOME\code\skill-scout
git init -b main
python -m venv .venv
.\.venv\Scripts\Activate.ps1          # macOS: source .venv/bin/activate
python -m pip install --upgrade pip
code .
```

Your prompt now starts with `(.venv)`. Activate it again every time you open a new terminal for this project.

Final layout:

```
skill-scout/
├── .env                 # your secrets, never committed
├── .env.example
├── .gitignore
├── requirements.txt
├── sources.yaml         # which repos to index
├── smoke_test.py
├── skill_scout/
│   ├── __init__.py
│   ├── config.py
│   ├── fetch.py
│   ├── store.py
│   ├── ingest.py
│   ├── search.py
│   ├── answer.py
│   ├── usage.py
│   └── cli.py
├── evals/
│   ├── cases.yaml
│   ├── run_eval.py
│   └── results/
├── data/                # cloned repos + Chroma index, not committed
└── logs/                # usage.jsonl, not committed
```

## Step 6: Project files

### `.gitignore`

```gitignore
.venv/
.env
data/
logs/
__pycache__/
*.pyc
```

### `requirements.txt`

```text
langchain-core>=1.0
langchain-aws
langchain-chroma
langchain-text-splitters
chromadb
langfuse
boto3
python-dotenv
pyyaml
```

Install:

```powershell
pip install -r requirements.txt
```

### `.env.example` (commit this one)

```ini
# AWS
AWS_PROFILE=skill-scout
AWS_REGION=us-east-1
EMBED_MODEL_ID=amazon.titan-embed-text-v2:0
# Paste the ID or inference profile ID from the Bedrock console (Step 3.4)
CHAT_MODEL_ID=

# Prices in USD per 1,000 tokens, from aws.amazon.com/bedrock/pricing (Step 3.5)
PRICE_INPUT_PER_1K_TOKENS=0
PRICE_OUTPUT_PER_1K_TOKENS=0
PRICE_EMBED_PER_1K_TOKENS=0

# LangFuse (leave blank to turn tracing off)
LANGFUSE_PUBLIC_KEY=
LANGFUSE_SECRET_KEY=
LANGFUSE_HOST=https://cloud.langfuse.com
```

Copy it to `.env` and fill in the real values:

```powershell
Copy-Item .env.example .env       # macOS: cp .env.example .env
```

### `sources.yaml`

List the repos that hold your skills. Check each URL exists before Day 1 afternoon; the ones below are a starting guess.

```yaml
repos:
  - https://github.com/arm-pz/recruiter-lens
  - https://github.com/arm-pz/applicant-kit
  - https://github.com/arm-pz/consistent-code-review
  - https://github.com/arm-pz/address-findings
  - https://github.com/arm-pz/spec-first
  - https://github.com/arm-pz/fable-conductor
  - https://github.com/arm-pz/harness-audit
  - https://github.com/arm-pz/inbox-sweep

# Files to index inside each repo. Add workflow files here later,
# for example "workflows/**/*.md".
include:
  - "**/SKILL.md"
```

### `skill_scout/__init__.py`

Empty file.

### `skill_scout/config.py`

```python
from __future__ import annotations

import os
from dataclasses import dataclass
from pathlib import Path

from dotenv import load_dotenv

ROOT = Path(__file__).resolve().parent.parent
load_dotenv(ROOT / ".env")


def _price(name: str) -> float:
    return float(os.getenv(name) or 0)


@dataclass(frozen=True)
class Settings:
    aws_profile: str | None = os.getenv("AWS_PROFILE") or None
    aws_region: str = os.getenv("AWS_REGION", "us-east-1")
    embed_model_id: str = os.getenv("EMBED_MODEL_ID", "amazon.titan-embed-text-v2:0")
    chat_model_id: str = os.getenv("CHAT_MODEL_ID", "")
    price_in_per_1k: float = _price("PRICE_INPUT_PER_1K_TOKENS")
    price_out_per_1k: float = _price("PRICE_OUTPUT_PER_1K_TOKENS")
    price_embed_per_1k: float = _price("PRICE_EMBED_PER_1K_TOKENS")
    langfuse_enabled: bool = bool(
        os.getenv("LANGFUSE_PUBLIC_KEY") and os.getenv("LANGFUSE_SECRET_KEY")
    )
    repos_dir: Path = ROOT / "data" / "repos"
    chroma_dir: Path = ROOT / "data" / "chroma"
    logs_dir: Path = ROOT / "logs"
    collection: str = "skills"


settings = Settings()
```

### `skill_scout/usage.py`

Every Bedrock call writes one line here. This is the cost record.

```python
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
```

### `skill_scout/fetch.py`

```python
from __future__ import annotations

import subprocess

import yaml

from .config import ROOT, settings


def load_sources() -> dict:
    with open(ROOT / "sources.yaml", encoding="utf-8") as f:
        return yaml.safe_load(f)


def fetch_repos() -> None:
    settings.repos_dir.mkdir(parents=True, exist_ok=True)
    for url in load_sources()["repos"]:
        name = url.rstrip("/").split("/")[-1].removesuffix(".git")
        dest = settings.repos_dir / name
        if dest.exists():
            subprocess.run(["git", "-C", str(dest), "pull", "--ff-only"], check=True)
        else:
            subprocess.run(["git", "clone", "--depth", "1", url, str(dest)], check=True)
        print(f"ok  {name}")
```

### `skill_scout/store.py`

```python
from __future__ import annotations

from langchain_aws import BedrockEmbeddings
from langchain_chroma import Chroma

from .config import settings


def get_embeddings() -> BedrockEmbeddings:
    return BedrockEmbeddings(
        model_id=settings.embed_model_id,
        region_name=settings.aws_region,
        credentials_profile_name=settings.aws_profile,
    )


def get_store() -> Chroma:
    return Chroma(
        collection_name=settings.collection,
        embedding_function=get_embeddings(),
        persist_directory=str(settings.chroma_dir),
        collection_metadata={"hnsw:space": "cosine"},
    )
```

### `skill_scout/ingest.py`

Each skill becomes one **summary** chunk (name + description, the part that matters most for picking a skill) plus **body** chunks from the rest of SKILL.md.

```python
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
```

### `skill_scout/search.py`

Fetch 20 chunks, keep the best chunk per skill, return the top `k` skills.

```python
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
```

### `skill_scout/answer.py`

```python
from __future__ import annotations

from langchain_aws import ChatBedrockConverse
from langchain_core.prompts import ChatPromptTemplate

from .config import settings
from .search import search
from .usage import log_usage

SYSTEM = """You help people pick agent skills from the skillsmith.tech catalog.
Use only the skills in the context. Recommend at most 3, best first.
For each one give the skill name, one sentence on why it fits the task, and its link.
If nothing in the context fits, say so plainly and suggest how to rephrase the task.
Never invent skills or links."""

PROMPT = ChatPromptTemplate.from_messages([
    ("system", SYSTEM),
    ("human", "Task: {question}\n\nContext:\n{context}"),
])


def _callbacks() -> list:
    if not settings.langfuse_enabled:
        return []
    from langfuse.langchain import CallbackHandler
    return [CallbackHandler()]


def _text(content) -> str:
    if isinstance(content, str):
        return content
    return "".join(part.get("text", "") for part in content if isinstance(part, dict))


def ask(question: str) -> str:
    if not settings.chat_model_id:
        raise SystemExit("Set CHAT_MODEL_ID in .env (Step 3.4).")

    hits = search(question, k=5)
    context = "\n\n".join(
        f"[{i + 1}] {h['skill']} ({h['url']})\n{h['text']}" for i, h in enumerate(hits)
    )

    llm = ChatBedrockConverse(
        model=settings.chat_model_id,
        region_name=settings.aws_region,
        credentials_profile_name=settings.aws_profile,
        temperature=0,
        max_tokens=600,
    )
    message = (PROMPT | llm).invoke(
        {"question": question, "context": context},
        config={"callbacks": _callbacks(), "run_name": "skill-scout-ask"},
    )

    usage = message.usage_metadata or {}
    tokens_in = usage.get("input_tokens", 0)
    tokens_out = usage.get("output_tokens", 0)
    cost = tokens_in / 1000 * settings.price_in_per_1k + tokens_out / 1000 * settings.price_out_per_1k
    log_usage({
        "kind": "ask",
        "question": question,
        "skills_retrieved": [h["skill"] for h in hits],
        "input_tokens": tokens_in,
        "output_tokens": tokens_out,
        "cost_usd": round(cost, 6),
    })
    return _text(message.content) + f"\n\n[{tokens_in} in / {tokens_out} out tokens, ~${cost:.6f}]"
```

### `skill_scout/cli.py`

```python
from __future__ import annotations

import argparse

from .config import settings


def main() -> None:
    parser = argparse.ArgumentParser(prog="skill-scout")
    sub = parser.add_subparsers(dest="cmd", required=True)
    sub.add_parser("fetch", help="clone or update the repos in sources.yaml")
    sub.add_parser("ingest", help="rebuild the vector index")
    p_search = sub.add_parser("search", help="find matching skills (no LLM call)")
    p_search.add_argument("query")
    p_search.add_argument("-k", type=int, default=5)
    p_ask = sub.add_parser("ask", help="get a recommendation from Claude on Bedrock")
    p_ask.add_argument("question")
    sub.add_parser("costs", help="summarise logs/usage.jsonl")
    args = parser.parse_args()

    try:
        if args.cmd == "fetch":
            from .fetch import fetch_repos
            fetch_repos()
        elif args.cmd == "ingest":
            from .ingest import ingest
            ingest()
        elif args.cmd == "search":
            from .search import search
            for i, hit in enumerate(search(args.query, k=args.k), 1):
                print(f"{i}. {hit['skill']:<28} distance={hit['distance']}  {hit['url']}")
        elif args.cmd == "ask":
            from .answer import ask
            print(ask(args.question))
        elif args.cmd == "costs":
            from .usage import summarise
            summarise()
    finally:
        if settings.langfuse_enabled:
            from langfuse import get_client
            get_client().flush()   # short CLI runs exit before traces are sent otherwise


if __name__ == "__main__":
    main()
```

### `smoke_test.py`

Run this before writing anything else. It checks credentials, the embedding model and the chat model.

```python
import boto3
from langchain_aws import BedrockEmbeddings, ChatBedrockConverse

from skill_scout.config import settings

session = boto3.Session(profile_name=settings.aws_profile, region_name=settings.aws_region)
who = session.client("sts").get_caller_identity()
print("OK  credentials:", who["Arn"])

emb = BedrockEmbeddings(model_id=settings.embed_model_id, region_name=settings.aws_region,
                        credentials_profile_name=settings.aws_profile)
print("OK  embeddings: vector length", len(emb.embed_query("hello")))

llm = ChatBedrockConverse(model=settings.chat_model_id, region_name=settings.aws_region,
                          credentials_profile_name=settings.aws_profile, max_tokens=20)
reply = llm.invoke("Reply with the single word OK.")
print("OK  chat:", reply.content, reply.usage_metadata)
```

## Step 7: Smoke test

```powershell
python smoke_test.py
```

You want three `OK` lines. If not, see **Troubleshooting** at the end.

## Step 8: Fetch and index the skills

```powershell
python -m skill_scout.cli fetch
python -m skill_scout.cli ingest
python -m skill_scout.cli search "review a pull request before merging"
python -m skill_scout.cli search "tailor my resume to a job description"
```

The first search should put `consistent-code-review` (or `address-findings`) near the top, and the second `recruiter-lens` or `applicant-kit`. If results look random, check that `ingest` found the number of skills you expect.

First commit:

```powershell
git add .
git commit -m "Index skillsmith skills into Chroma with Bedrock embeddings"
```

## Step 9: Ask, with tracing and cost

```powershell
python -m skill_scout.cli ask "I'm starting a new Claude Code project and want it to plan before coding"
python -m skill_scout.cli ask "clean up my Gmail inbox"
python -m skill_scout.cli ask "bake a sourdough loaf"      # should say nothing fits
python -m skill_scout.cli costs
```

Check three things:

1. The answer names real skills with real links, and the sourdough question gets a plain "nothing fits".
2. In LangFuse, open **Tracing**: you see one `skill-scout-ask` trace per question, with the prompt, the model call, latency and token counts.
3. `costs` prints totals that match the token counts in the terminal.

Commit:

```powershell
git add .
git commit -m "Add ask command with LangFuse tracing and per-call cost log"
```

## Step 10: Evals

The eval scores **retrieval only**: does the right skill come back? That needs no chat-model calls, so a full run costs only the query embeddings.

### `evals/cases.yaml`

Start with these and grow to 20. The `expected` value must match the skill's `name` in its SKILL.md frontmatter; check each one. Write the queries the way a stranger would, not in your skill's own words, or the score flatters you.

```yaml
cases:
  - query: "review this PR the same way every time"
    expected: consistent-code-review
  - query: "apply the review comments and fix them"
    expected: address-findings
  - query: "make the agent write a spec before it writes code"
    expected: spec-first
  - query: "why isn't my resume getting interviews"
    expected: recruiter-lens
  - query: "my Claude Code setup has too much config, trim it"
    expected: harness-audit
  - query: "get my inbox to zero"
    expected: inbox-sweep
```

### `evals/run_eval.py`

```python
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
```

Run it:

```powershell
python evals/run_eval.py
```

Then improve and re-run, keeping each result file so you can show the before and after. Things to try, one at a time:

- Raise or lower `chunk_size` in `ingest.py`.
- Index summary chunks only, and compare.
- Rewrite a weak skill's `description` frontmatter. This also improves how agents trigger the skill, so it helps Skillsmith directly.

The before-and-after numbers are your interview story: "I measured retrieval, changed X, and hit@3 went from A to B."

## Step 11: README and publish

Write a short README with: what it does, a three-line architecture note, how to run it, the latest eval scores, and the average cost per `ask` from `costs`. Then:

```powershell
gh auth login
git add .
git commit -m "Add retrieval evals and README"
gh repo create arm-pz/skill-scout --public --source . --push
```

Before pushing, run `git status` and confirm `.env` is **not** listed.

---

## Later phases

Each phase is small enough for one evening and closes a named gap.

| Phase | What | Gap it closes |
| --- | --- | --- |
| 2 | **MCP server**: expose `search` and `ask` as tools using the Python `mcp` package, so Claude Code or Cursor can ask "which skill fits this?" mid-task. One server per workflow, matching your Skillsmith plan. | Builds on your MCP strength, in Python |
| 3 | **LangGraph agent**: for bigger asks, plan a chain of skills (a workflow), check each step's fit, then answer. | LangGraph, agent orchestration in a framework |
| 4 | **Search box on skillsmith.tech** in React, calling a small API. | React |
| 5 | **Deploy**: API on AWS Lambda behind a function URL or API Gateway, index stored in S3, all defined in Terraform, plus a per-day request cap. | Serverless, infrastructure as code, cost controls |
| 6 | **Answer-quality evals**: score `ask` answers with an LLM judge (right skill named, no invented links), and log the scores to LangFuse. | Evaluations beyond retrieval |

## Resume point (only once it's built and the numbers are real)

> Built skill-scout, a RAG assistant over the skillsmith.tech catalog: Python and LangChain, Amazon Bedrock (Titan embeddings and Claude), Chroma vector store, LangFuse tracing and per-query token cost logging; retrieval measured with an eval set (hit@3: [your number]).

## Troubleshooting

| Error or symptom | Likely cause | Fix |
| --- | --- | --- |
| `AccessDeniedException` on invoke | Model not enabled, or IAM policy missing | Re-check Step 3 in **us-east-1**; check the policy is attached to `skill-scout-dev` |
| Access denied mentioning `aws-marketplace` | First use of a third-party model needs a marketplace subscription | Run one request in the Bedrock console **playground** as admin, or add `aws-marketplace:Subscribe` and `aws-marketplace:ViewSubscriptions` to the policy |
| `ValidationException ... on-demand throughput isn't supported` | Bare model ID used where an inference profile is required | Put the `us.` or `global.` inference profile ID in `CHAT_MODEL_ID` |
| `ResourceNotFoundException` / model not found | Wrong region | `AWS_REGION` in `.env` must match where you enabled the model |
| `The config profile (skill-scout) could not be found` | Step 2.4 skipped or a typo | `aws configure --profile skill-scout` |
| `Activate.ps1 cannot be loaded` | PowerShell execution policy | `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` |
| `ingest` says no files found | `fetch` not run, or wrong `include` pattern | Run `fetch`; check a repo in `data/repos` really has a `SKILL.md` |
| No traces in LangFuse | Wrong keys or host region | Check the three `LANGFUSE_` values; the host must match the region you signed up in |
| Costs show 0 | Prices left at 0 in `.env` | Fill them in from the Bedrock pricing page (Step 3.5) |
