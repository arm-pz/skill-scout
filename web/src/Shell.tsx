// The page frame around an answer: the hero with the ask box, the answer column and the
// OpenUI Lang source pane. Kept free of data fetching so it can also be rendered on the
// server for snapshot checks (scripts/snapshot.tsx).
import type { ReactNode } from "react";
import { SAMPLE_QUESTIONS } from "./sampleQuestions";

export type ShellProps = {
  query: string;
  onQuery?: (q: string) => void;
  onAsk?: (q: string) => void;
  streaming: boolean;
  mode: "checking" | "live" | "recorded";
  engine?: "llm" | "search";
  onEngine?: (e: "llm" | "search") => void;
  notice?: { kind: "info" | "error"; text: string } | null;
  source?: string | null;
  showSource?: boolean;
  onToggleSource?: () => void;
  children?: ReactNode;
};

const noop = () => {};

// Light syntax colouring for the OpenUI Lang pane: component names, @actions,
// strings and statement names.
const TOKEN = /("(?:[^"\\\n]|\\.)*"?)|(@[A-Za-z]+)|(\b[A-Z][A-Za-z]+(?=\())|(^[a-z]\w*(?= =))/gm;

function highlight(src: string): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  for (const m of src.matchAll(TOKEN)) {
    const i = m.index ?? 0;
    if (i > last) out.push(src.slice(last, i));
    const cls = m[1] ? "tok-str" : m[2] ? "tok-act" : m[3] ? "tok-comp" : "tok-id";
    out.push(
      <span key={i} className={cls}>
        {m[0]}
      </span>,
    );
    last = i + m[0].length;
  }
  if (last < src.length) out.push(src.slice(last));
  return out;
}

export function Shell({
  query,
  onQuery = noop,
  onAsk = noop,
  streaming,
  mode,
  engine = "llm",
  onEngine = noop,
  notice,
  source,
  showSource = false,
  onToggleSource = noop,
  children,
}: ShellProps) {
  const lines = source ? source.split("\n").filter(Boolean).length : 0;
  return (
    <div className="page">
      <header className="hero">
        <nav className="topbar" aria-label="Site">
          <span className="brand">
            <svg className="brand-mark" viewBox="0 0 32 32" aria-hidden="true">
              <path d="M7 3h12l7 7v19H7z" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinejoin="round" />
              <path d="M19 3v7h7" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinejoin="round" />
              <path d="M12 17h9M12 22h6" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
            </svg>
            skill-scout
          </span>
          <span className="top-links">
            <a href="https://skillsmith.tech" target="_blank" rel="noopener noreferrer">
              Skill catalog
            </a>
            <a href="https://github.com/arm-pz/skill-scout" target="_blank" rel="noopener noreferrer">
              Source
            </a>
          </span>
        </nav>

        <div className="hero-head">
          <h1>
            Find the skill
            <br />
            for the job.
          </h1>
          <p className="lead">
            Describe a task in plain words. skill-scout searches the skillsmith.tech catalog and answers with skill
            cards you can install from, drawn live by OpenUI.
          </p>
        </div>

        <form
          className="ask"
          onSubmit={(e) => {
            e.preventDefault();
            onAsk(query);
          }}
        >
          <label htmlFor="q" className="sr-only">
            Describe the task
          </label>
          <input
            id="q"
            value={query}
            onChange={(e) => onQuery(e.target.value)}
            placeholder="Describe the task, e.g. review my PR before merging"
            autoComplete="off"
          />
          <button type="submit" className="btn-go" disabled={streaming}>
            {streaming ? "Finding..." : "Find skills"}
          </button>
        </form>

        <div className="samples" role="group" aria-label="Sample tasks">
          <span className="samples-label">Try one:</span>
          {SAMPLE_QUESTIONS.map((s) => (
            <button
              key={s}
              type="button"
              className={`sample${query === s ? " active" : ""}`}
              onClick={() => onAsk(s)}
              disabled={streaming}
            >
              {s}
            </button>
          ))}
        </div>
      </header>

      <main className={`workspace${showSource ? " with-source" : ""}`}>
        <div className="answer-col">
          <div className="results-bar">
            {mode === "recorded" && (
              <p className="mode-note">
                Recorded answers from the public catalog. For live search, run{" "}
                <code>python -m skill_scout.cli serve</code>.
              </p>
            )}
            {mode === "live" && (
              <div className="engine" role="group" aria-label="Answer engine">
                <span>Answer with</span>
                <button
                  type="button"
                  className={`seg${engine === "llm" ? " on" : ""}`}
                  onClick={() => onEngine("llm")}
                >
                  Model
                </button>
                <button
                  type="button"
                  className={`seg${engine === "search" ? " on" : ""}`}
                  onClick={() => onEngine("search")}
                >
                  Search only
                </button>
              </div>
            )}
            {mode === "checking" && <span />}
            <button type="button" className="source-toggle" aria-pressed={showSource} onClick={onToggleSource}>
              {showSource ? "Hide the OpenUI Lang" : "Show the OpenUI Lang"}
            </button>
          </div>

          {notice && <div className={`notice ${notice.kind}`}>{notice.text}</div>}

          {children}
        </div>

        {showSource && (
          <aside className="source" aria-label="OpenUI Lang streamed by the model">
            <div className="source-head">
              <h2>What the model sent</h2>
              <p>
                {streaming ? "Streaming" : "Received"} {lines} {lines === 1 ? "line" : "lines"} of OpenUI Lang. Each
                line becomes part of the answer as it arrives.
              </p>
            </div>
            <pre>
              {highlight(source || "")}
              {streaming && <span className="caret" aria-hidden="true" />}
            </pre>
          </aside>
        )}
      </main>

      <footer className="footer">
        <span>
          Answers stream as OpenUI Lang and render with{" "}
          <a href="https://github.com/thesysdev/openui" target="_blank" rel="noopener noreferrer">
            OpenUI
          </a>
          .
        </span>
        <a href="https://github.com/arm-pz/skill-scout" target="_blank" rel="noopener noreferrer">
          arm-pz/skill-scout on GitHub
        </a>
      </footer>
    </div>
  );
}

export function Skeleton() {
  return (
    <div className="skeleton" aria-label="Loading">
      <div className="sk sk-q" />
      <div className="sk sk-line" />
      <div className="sk sk-best" />
      <div className="sk-row">
        <div className="sk sk-card" />
        <div className="sk sk-card" />
      </div>
    </div>
  );
}
