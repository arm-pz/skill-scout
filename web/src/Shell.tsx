// The page frame around an answer: the hero with the search box, the results area
// and the OpenUI Lang source panel. Kept free of data fetching so it can also be
// rendered on the server for snapshot checks (scripts/snapshot.tsx).
import type { ReactNode } from "react";
import { SAMPLE_QUESTIONS } from "./sampleQuestions";

// Skills in the skillsmith.tech catalog that skill-scout indexes (sources.yaml) and their
// siblings. The hero draws them as a field and plants the flag on the current best match.
const CATALOG = [
  "spec-first",
  "consistent-code-review",
  "address-findings",
  "harness-audit",
  "recruiter-lens",
  "applicant-kit",
  "inbox-sweep",
  "fable-conductor",
  "portable-harness",
  "mod-recipes",
  "lean-thread",
  "finishing-pass",
];

function bestOf(source?: string | null): string | null {
  if (!source) return null;
  const flagged = /SkillCard\("([^"]+)"[^\n]*,\s*true\)\s*$/m.exec(source);
  return flagged?.[1] ?? /SkillCard\("([^"]+)"/.exec(source)?.[1] ?? null;
}

function CatalogField({ found }: { found: string | null }) {
  const names = found && !CATALOG.includes(found) ? [found, ...CATALOG.slice(1)] : CATALOG;
  return (
    <div className="field-map" aria-label={found ? `Best match in the catalog: ${found}` : "The skill catalog"}>
      {names.map((n) => (
        <span key={n} className={`tile${n === found ? " found" : ""}`}>
          {n === found && <span className="flag" aria-hidden="true" />}
          {n}
        </span>
      ))}
    </div>
  );
}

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

// Light syntax colouring for the OpenUI Lang panel: component names, @actions,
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
  return (
    <div className="page">
      <section className="hero">
        <header className="topbar">
          <span className="brand">
            <svg className="brand-mark" viewBox="0 0 32 32" aria-hidden="true">
              <circle cx="13" cy="13" r="8.5" fill="none" stroke="currentColor" strokeWidth="3" />
              <path d="M19.5 19.5 27 27" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" />
              <circle cx="13" cy="13" r="3" className="brand-dot" />
            </svg>
            skill-scout
          </span>
          <a className="top-link" href="https://skillsmith.tech" target="_blank" rel="noopener noreferrer">
            skillsmith.tech catalog
          </a>
        </header>

        <div className="hero-inner">
          <div className="hero-copy">
          <h1>Find the skill for the job.</h1>
          <p className="lead">
            Describe a task in plain words. skill-scout searches the skillsmith.tech catalog and answers with cards
            you can compare and install, drawn live with OpenUI.
          </p>

          <form
            className="search"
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
              placeholder="e.g. review my PR before merging"
              autoComplete="off"
            />
            <button type="submit" className="btn-go" disabled={streaming}>
              {streaming ? "Scouting..." : "Find skills"}
            </button>
          </form>

          <div className="samples" role="group" aria-label="Sample tasks">
            <span className="samples-label">Try</span>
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
          </div>
          <CatalogField found={bestOf(source)} />
        </div>
      </section>

      <main className="results">
        <div className="results-bar">
          {mode === "recorded" && (
            <p className="mode-note">
              Recorded answers from the public catalog. Run <code>python -m skill_scout.cli serve</code> for live
              search.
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
            {showSource ? "Hide OpenUI Lang" : "Show OpenUI Lang"}
          </button>
        </div>

        {notice && <div className={`notice ${notice.kind}`}>{notice.text}</div>}

        <div className={`workspace${showSource ? " with-source" : ""}`}>
          <div className="answer-col">{children}</div>
          {showSource && (
            <aside className="source" aria-label="OpenUI Lang streamed by the model">
              <div className="source-head">
                <span>OpenUI Lang</span>
                <span className="source-count">{source ? `${source.split("\n").filter(Boolean).length} lines` : ""}</span>
              </div>
              <pre>
                {highlight(source || "")}
                {streaming && <span className="caret" aria-hidden="true" />}
              </pre>
            </aside>
          )}
        </div>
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
          arm-pz/skill-scout
        </a>
      </footer>
    </div>
  );
}

export function Skeleton() {
  return (
    <div className="skeleton" aria-label="Loading">
      <div className="sk sk-q" />
      <div className="sk sk-best" />
      <div className="sk-row">
        <div className="sk sk-card" />
        <div className="sk sk-card" />
      </div>
    </div>
  );
}
