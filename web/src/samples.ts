// Recorded answers, used when the skill-scout server isn't running.
// Each file is OpenUI Lang written from the real SKILL.md files of the public skills
// in sources.yaml. `npm run check` parses them against the library.
import reviewAndFix from "./samples/review-and-fix.oui?raw";
import compareReview from "./samples/compare-review.oui?raw";
import jobSearch from "./samples/job-search.oui?raw";
import inbox from "./samples/inbox.oui?raw";
import noMatch from "./samples/no-match.oui?raw";

export const SAMPLE_QUESTIONS = [
  "Review my PR before merging, then fix what it finds",
  "Get my resume ready for a backend role",
  "My inbox has thousands of unread emails",
  "Book me a flight to Dubai",
];

const ROUTES: { test: RegExp; text: string }[] = [
  { test: /\bcompare\b/i, text: compareReview },
  { test: /\b(review|pr|pull request|diff|findings?)\b/i, text: reviewAndFix },
  { test: /\b(resume|cv|job|linkedin|interview|cover letter)\b/i, text: jobSearch },
  { test: /\b(inbox|e-?mails?|gmail|outlook)\b/i, text: inbox },
  { test: /\b(flight|travel|hotel|book me)\b/i, text: noMatch },
];

export function pickSample(question: string): string | null {
  return ROUTES.find((r) => r.test.test(question))?.text ?? null;
}
