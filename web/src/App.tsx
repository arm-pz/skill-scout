import { useCallback, useEffect, useRef, useState } from "react";
import { Renderer, type ActionEvent } from "@openuidev/react-lang";
import { library } from "./library";
import { pickSample, SAMPLE_QUESTIONS } from "./samples";

type Mode = "checking" | "live" | "recorded";
type Engine = "llm" | "search";

const API = "/api";

function isGithub(url: unknown): url is string {
  if (typeof url !== "string") return false;
  try {
    const u = new URL(url);
    return u.protocol === "https:" && u.hostname === "github.com";
  } catch {
    return false;
  }
}

// Feeds a recorded answer to the renderer a few characters at a time,
// so it streams in the same way a model answer does.
async function streamText(text: string, onChunk: (soFar: string) => void, signal: AbortSignal) {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) {
    onChunk(text);
    return;
  }
  for (let i = 0; i < text.length; i += 14) {
    if (signal.aborted) return;
    onChunk(text.slice(0, i + 14));
    await new Promise((r) => setTimeout(r, 14));
  }
}

export default function App() {
  const [mode, setMode] = useState<Mode>("checking");
  const [engine, setEngine] = useState<Engine>("llm");
  const [query, setQuery] = useState("");
  const [response, setResponse] = useState<string | null>(null);
  const [streaming, setStreaming] = useState(false);
  const [notice, setNotice] = useState<{ kind: "info" | "error"; text: string } | null>(null);
  const abort = useRef<AbortController | null>(null);

  useEffect(() => {
    fetch(`${API}/health`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((h: { llm?: boolean }) => {
        setMode("live");
        setEngine(h.llm ? "llm" : "search");
      })
      .catch(() => setMode("recorded"));
  }, []);

  const run = useCallback(
    async (question: string) => {
      const q = question.trim();
      if (!q) return;
      setQuery(q);
      abort.current?.abort();
      const ctrl = new AbortController();
      abort.current = ctrl;
      setNotice(null);
      setResponse("");
      setStreaming(true);
      try {
        if (mode === "live") {
          const res = await fetch(`${API}/ask`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ question: q, engine }),
            signal: ctrl.signal,
          });
          if (!res.ok || !res.body) throw new Error(await res.text());
          const reader = res.body.getReader();
          const decoder = new TextDecoder();
          let text = "";
          for (;;) {
            const { value, done } = await reader.read();
            if (done) break;
            text += decoder.decode(value, { stream: true });
            setResponse(text);
          }
        } else {
          const sample = pickSample(q);
          if (!sample) {
            setResponse(null);
            setNotice({
              kind: "info",
              text: "This page is showing recorded answers, so it only knows the sample questions. Run the skill-scout server for live search.",
            });
            return;
          }
          await streamText(sample, setResponse, ctrl.signal);
        }
      } catch (err) {
        if (ctrl.signal.aborted) return;
        setResponse(null);
        setNotice({ kind: "error", text: "skill-scout couldn't answer that. Check the server log and try again." });
        console.error(err);
      } finally {
        if (abort.current === ctrl) setStreaming(false);
      }
    },
    [mode, engine],
  );

  const onAction = useCallback(
    (event: ActionEvent) => {
      if (event.type === "continue_conversation") {
        void run(event.humanFriendlyMessage);
      } else if (event.type === "open_url" && isGithub(event.params.url)) {
        window.open(event.params.url, "_blank", "noopener,noreferrer");
      }
    },
    [run],
  );

  return (
    <div className="page">
      <header className="topbar">
        <div className="brand">
          <span className="brand-name">skill-scout</span>
          <span className="brand-by">by skillsmith.tech</span>
        </div>
        <a className="btn-ghost" href="https://skillsmith.tech" target="_blank" rel="noopener noreferrer">
          Skill catalog
        </a>
      </header>

      <main className="main">
        <form
          className="search"
          onSubmit={(e) => {
            e.preventDefault();
            void run(query);
          }}
        >
          <label htmlFor="q" className="sr-only">
            Describe the task
          </label>
          <svg className="search-icon" viewBox="0 0 20 20" aria-hidden="true">
            <circle cx="9" cy="9" r="6" fill="none" stroke="currentColor" strokeWidth="1.6" />
            <path d="M13.5 13.5 17 17" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
          <input
            id="q"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Describe the task, e.g. review a PR before merging"
            autoComplete="off"
          />
          <button type="submit" className="btn-primary" disabled={streaming}>
            {streaming ? "Finding..." : "Find skills"}
          </button>
        </form>

        <div className="filters" role="group" aria-label="Sample questions">
          {SAMPLE_QUESTIONS.map((s) => (
            <button
              key={s}
              type="button"
              className={`filter-chip${query === s ? " active" : ""}`}
              onClick={() => void run(s)}
              disabled={streaming}
            >
              {s}
            </button>
          ))}
        </div>

        {mode === "recorded" && (
          <div className="notice info">
            Recorded answers. Each one is OpenUI Lang streamed into the renderer below. Start{" "}
            <code>python -m skill_scout.cli serve</code> for live search over the catalog.
          </div>
        )}
        {mode === "live" && (
          <div className="engine" role="group" aria-label="Answer engine">
            <span className="caption">Answer with</span>
            <button
              type="button"
              className={`filter-chip${engine === "llm" ? " active" : ""}`}
              onClick={() => setEngine("llm")}
            >
              Model
            </button>
            <button
              type="button"
              className={`filter-chip${engine === "search" ? " active" : ""}`}
              onClick={() => setEngine("search")}
            >
              Search only
            </button>
          </div>
        )}

        {notice && <div className={`notice ${notice.kind}`}>{notice.text}</div>}

        {streaming && !response && <Skeleton />}

        {response && (
          <Renderer
            response={response}
            library={library}
            isStreaming={streaming}
            onAction={onAction}
            onError={(errors) => errors.length && console.warn("OpenUI errors", errors)}
          />
        )}

      </main>

      <footer className="footer">
        Answers render with{" "}
        <a href="https://github.com/thesysdev/openui" target="_blank" rel="noopener noreferrer">
          OpenUI
        </a>
        . Source:{" "}
        <a href="https://github.com/arm-pz/skill-scout" target="_blank" rel="noopener noreferrer">
          arm-pz/skill-scout
        </a>
      </footer>
    </div>
  );
}

function Skeleton() {
  return (
    <div className="skeleton" aria-label="Loading">
      <div className="sk line w60" />
      <div className="card-grid">
        <div className="sk card" />
        <div className="sk card" />
      </div>
    </div>
  );
}
