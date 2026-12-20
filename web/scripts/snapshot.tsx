// Dev helper: renders a recorded answer to static HTML on the server, so the look can be
// checked without a browser (e.g. HTML -> PDF -> PNG with WeasyPrint and pdftoppm).
// Usage: tsx scripts/snapshot.tsx <sample.oui> <out.html> [--no-source]
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { renderToString } from "react-dom/server";
import { Renderer } from "@openuidev/react-lang";
import { library } from "../src/library.tsx";
import { Shell } from "../src/Shell.tsx";
import { SAMPLE_QUESTIONS } from "../src/sampleQuestions.ts";

const here = dirname(fileURLToPath(import.meta.url));
const [, , sample, out, flag] = process.argv;
const text = readFileSync(sample, "utf8");
const question = /root = Scout\("([^"]*)"/.exec(text)?.[1] ?? SAMPLE_QUESTIONS[0];
const showSource = flag !== "--no-source";

const body = renderToString(
  <Shell query={question} mode="recorded" streaming={false} source={text} showSource={showSource}>
    <Renderer response={text} library={library} isStreaming={false} />
  </Shell>,
);

const fonts = resolve(here, "../node_modules/@fontsource");
const face = (family: string, pkg: string, w: number) =>
  `@font-face{font-family:"${family}";font-weight:${w};src:url("file://${fonts}/${pkg}/files/${pkg}-latin-${w}-normal.woff") format("woff")}`;
const css = [
  face("Schibsted Grotesk", "schibsted-grotesk", 400),
  face("Schibsted Grotesk", "schibsted-grotesk", 500),
  face("Schibsted Grotesk", "schibsted-grotesk", 600),
  face("Schibsted Grotesk", "schibsted-grotesk", 700),
  face("JetBrains Mono", "jetbrains-mono", 400),
  readFileSync(resolve(here, "../src/styles.css"), "utf8"),
  "span[role=button]{display:inline-block;line-height:1.2}",
].join("\n");

// WeasyPrint lays <button> out differently from browsers (text sits at the top), so the
// snapshot swaps buttons for spans with the same classes (snapshot-buttons).
const html = body.replace(/<button/g, '<span role="button"').replace(/<\/button>/g, "</span>");
writeFileSync(out, `<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body>${html}</body></html>`);
console.log(`wrote ${out}`);
