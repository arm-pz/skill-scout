import { useCallback, useEffect, useRef, useState } from "react";
import { Renderer, type ActionEvent } from "@openuidev/react-lang";
import { library } from "./library";
import { pickSample, SAMPLE_QUESTIONS } from "./samples";
import { Shell, Skeleton } from "./Shell";

type Mode = "checking" | "live" | "recorded";
type Engine = "llm" | "search";

const API = "./api";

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
  for (let i = 0; i < text.length; i += 9) {
    if (signal.aborted) return;
    onChunk(text.slice(0, i + 9));
    await new Promise((r) => setTimeout(r, 12));
  }
  onChunk(text);
}

export default function App() {
  const [mode, setMode] = useState<Mode>("checking");
  const [engine, setEngine] = useState<Engine>("llm");
  const [query, setQuery] = useState("");
  const [response, setResponse] = useState<string | null>(null);
  const [streaming, setStreaming] = useState(false);
  const [notice, setNotice] = useState<{ kind: "info" | "error"; text: string } | null>(null);
  const [showSource, setShowSource] = useState(() => window.matchMedia("(min-width: 1100px)").matches);
  const abort = useRef<AbortController | null>(null);
  const started = useRef(false);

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
              text: "These are recorded answers, so only the sample tasks have one. Run the skill-scout server to search the catalog for anything.",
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

  // In recorded mode, play the first sample so the page opens on a real answer.
  useEffect(() => {
    if (mode === "recorded" && !started.current) {
      started.current = true;
      void run(SAMPLE_QUESTIONS[0]);
    }
  }, [mode, run]);

  const onAction = useCallback(
    (event: ActionEvent) => {
      if (event.type === "continue_conversation") {
        void run(event.humanFriendlyMessage);
        document.querySelector(".results")?.scrollIntoView({ behavior: "smooth", block: "start" });
      } else if (event.type === "open_url" && isGithub(event.params.url)) {
        window.open(event.params.url, "_blank", "noopener,noreferrer");
      }
    },
    [run],
  );

  return (
    <Shell
      query={query}
      onQuery={setQuery}
      onAsk={(q) => void run(q)}
      streaming={streaming}
      mode={mode}
      engine={engine}
      onEngine={setEngine}
      notice={notice}
      source={response}
      showSource={showSource}
      onToggleSource={() => setShowSource((v) => !v)}
    >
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
    </Shell>
  );
}
