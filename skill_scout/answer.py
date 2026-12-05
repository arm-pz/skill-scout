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
