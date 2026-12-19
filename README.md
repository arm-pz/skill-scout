# skill-scout

A RAG search assistant for the skillsmith.tech agent-skill catalog: describe a task, get the skill to use.

Python, LangChain, Amazon Bedrock (Titan embeddings + Claude), Chroma, LangFuse.

Status: work in progress. Full build plan in [docs/PLAN.md](docs/PLAN.md).

## Web UI (OpenUI)

Answers can render as interactive cards instead of text, using [OpenUI](https://github.com/thesysdev/openui) (MIT). The model answers in OpenUI Lang, and the React app in `web/` renders it as it streams: a card per matched skill with a fit badge and a copyable install command, a side-by-side compare table, a step list for skills that chain, and follow-up buttons that ask the next question. The look follows `DESIGN.md`.

```
question ──> search (Chroma) ──> Claude on Bedrock, with the system prompt
                                  generated from web/src/library.tsx
                                        │  OpenUI Lang, streamed
                                        ▼
                     skill_scout/server.py  ──>  web/ (Renderer + skill-scout components)
```

Run it:

```bash
cd web && npm install && npm run build && cd ..
python -m skill_scout.cli serve          # http://127.0.0.1:8787
```

- Without `CHAT_MODEL_ID` set, the server answers in **search-only** mode: cards built straight from the search hits, with no model call (`skill_scout/ui.py`). Compare tables and step lists need the model.
- `python -m skill_scout.cli search "review a PR" --ui` and `ask "..." --ui` print OpenUI Lang in the terminal.
- With no server running, the page plays **recorded answers** from `web/src/samples/`, written from the public skills' own SKILL.md files, so the UI can be shown without AWS.
- After changing a component in `web/src/library.tsx`, run `npm run prompt` to regenerate `skill_scout/prompts/openui_system.txt`, and `npm run check` to parse every sample against the library.
- Dev loop: `python -m skill_scout.cli serve` in one terminal, `cd web && npm run dev` in another (Vite proxies `/api`).
- Tests: `pip install pytest && python -m pytest tests`.
