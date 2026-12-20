// The OpenUI component library for skill-scout answers.
// The model may only use these components. Styles follow DESIGN.md (see styles.css).
import { useState } from "react";
import {
  action,
  createLibrary,
  defineComponent,
  useIsStreaming,
  useTriggerAction,
} from "@openuidev/react-lang";
import { z } from "zod/v4";

const Fit = z.enum(["strong", "partial", "none"]);
type FitLevel = z.infer<typeof Fit>;

const FIT_WORD: Record<FitLevel, string> = {
  strong: "Strong fit",
  partial: "Partial fit",
  none: "No fit",
};

const FIT_LEVEL: Record<FitLevel, number> = { strong: 3, partial: 2, none: 1 };

function FitBadge({ fit }: { fit?: FitLevel }) {
  if (!fit) return null;
  return (
    <span className={`fit fit-${fit}`}>
      <span className="fit-bars" aria-hidden="true">
        {[1, 2, 3].map((n) => (
          <span key={n} className={n <= FIT_LEVEL[fit] ? "on" : undefined} />
        ))}
      </span>
      {FIT_WORD[fit]}
    </span>
  );
}

function BestBadge() {
  return <span className="best-tag">Best fit</span>;
}

function CopyBlock({ text, label }: { text?: string; label: string }) {
  const [copied, setCopied] = useState(false);
  if (!text) return null;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  };
  return (
    <div className="code-block">
      <span className="prompt" aria-hidden="true">$</span>
      <code>{text}</code>
      <button type="button" className="copy-btn" onClick={copy} aria-label={label}>
        {copied ? "Copied" : "Copy"}
      </button>
    </div>
  );
}

// Links are only rendered for GitHub URLs, so the model cannot send people elsewhere.
function safeUrl(url?: string): string | undefined {
  if (!url) return undefined;
  try {
    const u = new URL(url);
    return u.protocol === "https:" && u.hostname === "github.com" ? u.toString() : undefined;
  } catch {
    return undefined;
  }
}

// ---------- Answer text ----------

const Answer = defineComponent({
  name: "Answer",
  description:
    "The short written reply above the results: one to three sentences saying which skill to use and why. Plain prose, no markdown.",
  props: z.object({
    text: z.string().describe("One to three plain sentences"),
  }),
  component: ({ props }) => <p className="answer">{props.text}</p>,
});

// ---------- Skill card ----------

const SkillCard = defineComponent({
  name: "SkillCard",
  description:
    "One matched skill. Use only skills from the retrieved context, with the exact name, repo and url given there.",
  props: z.object({
    name: z.string().describe("Skill name exactly as in the context"),
    repo: z.string().describe("owner/repo, e.g. arm-pz/consistent-code-review"),
    fit: Fit.describe("How well it fits the task"),
    why: z.string().describe("One sentence on why it fits this task"),
    description: z.string().describe("What the skill does, from its SKILL.md, at most two sentences"),
    install: z.string().describe("Install command, e.g. npx skills add owner/repo --skill name"),
    url: z.string().describe("Link to the SKILL.md, from the context"),
    tags: z.array(z.string()).optional().describe("Up to three short category tags"),
    best: z.boolean().optional().describe("true for the single best match only"),
  }),
  component: ({ props }) => {
    const [open, setOpen] = useState(false);
    const href = safeUrl(props.url);
    return (
      <article className={`skill-card${props.best ? " best" : ""}`}>
        <div className="file-tab">
          <span>SKILL.md</span>
          {props.best && <span className="tab-note">Best fit for this task</span>}
        </div>
        <div className="card-body">
          <div className="card-text">
            <div className="card-head">
              <div>
                <h3>{props.name}</h3>
                {props.repo && <div className="repo">{props.repo}</div>}
              </div>
              <FitBadge fit={props.fit} />
            </div>
            {props.why && <p className="why">{props.why}</p>}
            {props.description && <p className={`desc${open ? " open" : ""}`}>{props.description}</p>}
            {props.description && props.description.length > 180 && (
              <button type="button" className="link-btn" onClick={() => setOpen(!open)}>
                {open ? "Show less" : "Show more"}
              </button>
            )}
          </div>
          <div className="card-use">
            <CopyBlock text={props.install} label={`Copy install command for ${props.name}`} />
            <div className="card-foot">
              <div className="chips">
                {(props.tags ?? []).slice(0, 3).map((t) => (
                  <span key={t} className="chip">
                    {t}
                  </span>
                ))}
              </div>
              {href && (
                <a className="open-link" href={href} target="_blank" rel="noopener noreferrer">
                  Read the SKILL.md
                </a>
              )}
            </div>
          </div>
        </div>
      </article>
    );
  },
});

const Matches = defineComponent({
  name: "Matches",
  description: "A grid of SkillCards, best match first. At most three cards.",
  props: z.object({
    title: z.string().describe('Section title, e.g. "Top matches"'),
    cards: z.array(SkillCard.ref),
  }),
  component: ({ props, renderNode }) => (
    <section className="section matches">
      <h2>{props.title}</h2>
      <div className="card-grid">{renderNode(props.cards)}</div>
    </section>
  ),
});

// ---------- Compare view ----------

const CompareSkill = defineComponent({
  name: "CompareSkill",
  description: "One column of a Compare table. Each cell is one short line.",
  props: z.object({
    name: z.string(),
    repo: z.string(),
    fit: Fit,
    does: z.string().describe("What it does"),
    bestFor: z.string().describe("Who or what it is best for"),
    input: z.string().describe("What it needs as input"),
    output: z.string().describe("What it produces"),
    install: z.string(),
    best: z.boolean().optional().describe("true for the recommended column only"),
  }),
  // Rendered by Compare, which lays the columns out as a table.
  component: () => null,
});

type CompareCol = {
  name?: string;
  repo?: string;
  fit?: FitLevel;
  does?: string;
  bestFor?: string;
  input?: string;
  output?: string;
  install?: string;
  best?: boolean;
};

function colProps(node: unknown): CompareCol {
  if (node && typeof node === "object" && "props" in node) {
    return ((node as { props: CompareCol }).props ?? {}) as CompareCol;
  }
  return {};
}

const ROWS: { key: keyof CompareCol; label: string; mono?: boolean }[] = [
  { key: "fit", label: "Fit" },
  { key: "does", label: "What it does" },
  { key: "bestFor", label: "Best for" },
  { key: "input", label: "Inputs" },
  { key: "output", label: "Output" },
  { key: "install", label: "Install", mono: true },
];

const Compare = defineComponent({
  name: "Compare",
  description:
    "Side-by-side comparison of 2 to 4 skills when several could fit or the user asks to compare. Skills are columns.",
  props: z.object({
    title: z.string().describe('Section title, e.g. "Compare"'),
    skills: z.array(CompareSkill.ref),
  }),
  component: ({ props }) => {
    const cols = (props.skills ?? []).map(colProps);
    return (
      <section className="section wide">
        <h2>{props.title}</h2>
        <div className="compare-wrap">
          <table className="compare">
            <thead>
              <tr>
                <th scope="col" className="row-label">
                  <span className="sr-only">Attribute</span>
                </th>
                {cols.map((c, i) => (
                  <th scope="col" key={i} className={c.best ? "best" : undefined}>
                    {c.best && <BestBadge />}
                    <div className="col-name">{c.name}</div>
                    <div className="repo">{c.repo}</div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ROWS.map((row) => (
                <tr key={row.key}>
                  <th scope="row" className="row-label">
                    {row.label}
                  </th>
                  {cols.map((c, i) => (
                    <td key={i} className={[row.mono && "mono", c.best && "best-col"].filter(Boolean).join(" ") || undefined}>
                      {row.key === "fit" ? <FitBadge fit={c.fit} /> : String(c[row.key] ?? "")}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    );
  },
});

// ---------- Step list ----------

const Step = defineComponent({
  name: "Step",
  description: "One step of a workflow that chains skills.",
  props: z.object({
    title: z.string().describe("What this step does, e.g. Review the PR"),
    skill: z.string().describe("Skill name used in this step"),
    fit: Fit,
    produces: z.string().describe("One line on what this step produces"),
    start: z.boolean().optional().describe("true for the step to start with"),
  }),
  component: () => null,
});

const Steps = defineComponent({
  name: "Steps",
  description:
    "An ordered workflow when the task needs several skills in sequence (first this skill, then that one).",
  props: z.object({
    title: z.string().describe('Section title, e.g. "Run them in this order"'),
    steps: z.array(Step.ref),
  }),
  component: ({ props }) => {
    const steps = (props.steps ?? []).map(
      (s) => colProps(s) as unknown as { title?: string; skill?: string; fit?: FitLevel; produces?: string; start?: boolean },
    );
    return (
      <section className="section steps-section">
        <h2>{props.title}</h2>
        <ol className="steps">
          {steps.map((s, i) => (
            <li key={i} className={s.start ? "start" : undefined}>
              <span className="step-num" aria-hidden="true">
                {i + 1}
              </span>
              <div className="step-body">
                <h3>{s.title}</h3>
                <code className="step-skill">{s.skill}</code>
                <p>{s.produces}</p>
                <FitBadge fit={s.fit} />
              </div>
            </li>
          ))}
        </ol>
      </section>
    );
  },
});

// ---------- Follow-ups and empty state ----------

const Ask = defineComponent({
  name: "Ask",
  description:
    'A follow-up button. Its action is @ToAssistant("the follow-up question"), e.g. to compare the matches or show the workflow.',
  props: z.object({
    label: z.string().describe("Short button text"),
    action: action().optional(),
  }),
  component: ({ props }) => {
    const trigger = useTriggerAction();
    const streaming = useIsStreaming();
    return (
      <button
        type="button"
        className="ask-btn"
        disabled={streaming}
        onClick={() => trigger(props.label, undefined, props.action)}
      >
        {props.label}
      </button>
    );
  },
});

const FollowUps = defineComponent({
  name: "FollowUps",
  description: "A row of up to three Ask buttons offering the next useful question.",
  props: z.object({
    asks: z.array(Ask.ref),
  }),
  component: ({ props, renderNode }) => (
    <div className="follow-ups">
      <span className="follow-label">Ask next:</span>
      {renderNode(props.asks)}
    </div>
  ),
});

const NoMatch = defineComponent({
  name: "NoMatch",
  description:
    "Use when no retrieved skill fits the task. Never show weak matches as if they fit. Offer up to three rephrasings as Ask buttons.",
  props: z.object({
    message: z.string().describe("One sentence suggesting how to rephrase"),
    asks: z.array(Ask.ref).optional(),
  }),
  component: ({ props, renderNode }) => (
    <section className="no-match">
      <h3>No skill fits this task yet</h3>
      <p>{props.message}</p>
      {props.asks && <div className="follow-ups center">{renderNode(props.asks)}</div>}
    </section>
  ),
});

// ---------- Root ----------

const Scout = defineComponent({
  name: "Scout",
  description: "The whole answer. Always the root.",
  props: z.object({
    question: z.string().describe("The user's task, echoed back"),
    blocks: z.array(
      z.union([Answer.ref, Matches.ref, Compare.ref, Steps.ref, NoMatch.ref, FollowUps.ref]),
    ),
  }),
  component: ({ props, renderNode }) => (
    <div className="scout">
      {props.question && <h2 className="question">{props.question}</h2>}
      {renderNode(props.blocks)}
    </div>
  ),
});

export const library = createLibrary({
  root: "Scout",
  components: [Scout, Answer, Matches, SkillCard, Compare, CompareSkill, Steps, Step, FollowUps, Ask, NoMatch],
});

export const promptOptions = {
  preamble:
    "You are skill-scout. You help people pick agent skills from the skillsmith.tech catalog. " +
    "You answer only in OpenUI Lang, using the components below, never in markdown or prose outside them.",
  additionalRules: [
    "Use only skills that appear in the retrieved context. Copy each skill's name, repo and url exactly. Never invent a skill, repo, url or install command.",
    "Start with root = Scout(question, [answer, ...]). The first block is always an Answer.",
    "For a normal search, show a Matches block with at most three SkillCards, best first. Set best: true on the first card only.",
    "Add a Compare block only when two or more skills fit or the user asks to compare.",
    "Add a Steps block only when the task needs several skills in a sequence.",
    "When nothing fits, use NoMatch instead of Matches and do not show weak matches.",
    "End with a FollowUps block of up to three Ask buttons, each with @ToAssistant and a follow-up question.",
    "Keep every string short. Compare cells are one short line each.",
  ],
  examples: [
    `root = Scout("Review a pull request before merging", [answer, matches, more])
answer = Answer("Use consistent-code-review: it gives the same findings each time you re-run it on unchanged code.")
matches = Matches("Top matches", [c1])
c1 = SkillCard("consistent-code-review", "arm-pz/consistent-code-review", "strong", "It reviews a PR or diff and keeps findings stable across re-runs.", "Deterministic, evidence-backed code review that produces the same findings on re-runs of unchanged code.", "npx skills add arm-pz/consistent-code-review --skill consistent-code-review", "https://github.com/arm-pz/consistent-code-review/blob/main/skills/consistent-code-review/SKILL.md", ["code review"], true)
more = FollowUps([a1])
a1 = Ask("Then fix the findings?", @ToAssistant("How do I fix the review findings on my PR?"))`,
  ],
};
