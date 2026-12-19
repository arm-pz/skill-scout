// Writes the OpenUI system prompt generated from the component library,
// so the Python side (skill_scout/ui.py) can send it to the model.
// Run after changing src/library.tsx:  npm run prompt
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { library, promptOptions } from "../src/library.tsx";

const here = dirname(fileURLToPath(import.meta.url));
const out = resolve(here, "../../skill_scout/prompts/openui_system.txt");
mkdirSync(dirname(out), { recursive: true });
const prompt = library.prompt(promptOptions);
writeFileSync(out, prompt.trimEnd() + "\n");
console.log(`Wrote ${out} (${prompt.length} chars)`);
