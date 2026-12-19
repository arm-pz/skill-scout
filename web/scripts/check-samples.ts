// Parses every recorded answer in src/samples against the library and fails on any error,
// so a sample (or a model answer saved as one) can't drift from the components.
import { readdirSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createParser } from "@openuidev/react-lang";
import { library } from "../src/library.tsx";

const here = dirname(fileURLToPath(import.meta.url));
const files = process.argv.slice(2);
const dir = resolve(here, "../src/samples");
const targets = files.length ? files : readdirSync(dir).filter((f: string) => f.endsWith(".oui")).map((f: string) => resolve(dir, f));
const parser = createParser(library.toJSONSchema(), library.root);

let failed = 0;
for (const file of targets) {
  const result = parser.parse(readFileSync(file, "utf8"));
  const errors = result.meta?.errors ?? [];
  const unresolved = result.meta?.unresolved ?? [];
  const ok = result.root && errors.length === 0 && unresolved.length === 0;
  console.log(`${ok ? "ok  " : "FAIL"} ${file.split("/").pop()}`);
  for (const e of errors) console.log("     ", JSON.stringify(e));
  if (unresolved.length) console.log("      unresolved:", unresolved.join(", "));
  if (!ok) failed++;
}
process.exit(failed ? 1 : 0);
