// Runs the whole Braid pipeline with a fake model — no network, no API key.
//   npx tsx scripts/braid-test.ts
import { MockLanguageModelV3 } from "ai/test";
import { answerQuestion, REFUSAL } from "../src/lib/braid/answer";
import { search } from "../src/lib/braid/retrieve";
import { checkRate, _reset, DEFAULT_LIMITS } from "../src/lib/braid/ratelimit";
import { describeError } from "../src/lib/braid/model";
import { PASSAGES } from "../src/lib/braid/retrieve";
import { docLink, videoLink } from "../src/lib/braid/links";

const usage = {
  inputTokens: { total: 1, noCache: 1, cacheRead: 0, cacheWrite: 0 },
  outputTokens: { total: 1, text: 1, reasoning: 0 },
};
const reply = (obj: unknown) => ({
  content: [{ type: "text" as const, text: JSON.stringify(obj) }],
  finishReason: { unified: "stop" as const, raw: "stop" },
  usage,
  warnings: [],
});
const mock = (...r: unknown[]) => {
  let n = 0; // serve responses strictly in order (the SDK's array form is off by one)
  return new MockLanguageModelV3({ doGenerate: async () => reply(r[n++]) as any });
};

let failed = 0;
const check = (name: string, ok: boolean, extra = "") => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${extra ? "  — " + extra : ""}`);
  if (!ok) failed++;
};

(async () => {
  const q = "Where did someone discuss representation?";
  const terms = ["representation", "symbol", "pattern"];
  const top = search([q, q, ...terms], 10)[0].passage;
  const realQuote = top.text.split(/\s+/).slice(0, 12).join(" ");

  // A. a well-behaved model
  let m = mock({ terms }, { answerable: true, answer: `${top.speaker} discusses it.`, citations: [{ id: top.id, quote: realQuote }] });
  let r = await answerQuestion(q, m);
  check("A. valid citation is kept", !r.refused && r.citations.length === 1 && r.citations[0].speaker === top.speaker,
    `${r.citations[0]?.speaker} ${r.citations[0]?.symposium} ${r.citations[0]?.timestamp}`);
  check("A. links carried through", r.citations[0]?.doc_url.startsWith(top.doc_url) === true);

  // B. real passage, invented quote
  m = mock({ terms }, { answerable: true, answer: "x", citations: [{ id: top.id, quote: "this sentence was never said by anyone" }] });
  r = await answerQuestion(q, m);
  check("B. fabricated quote is dropped -> refusal", r.refused && r.answer === REFUSAL && r.citations.length === 0);

  // C. passage that was never retrieved
  m = mock({ terms }, { answerable: true, answer: "x", citations: [{ id: "S9-0_00-01", quote: realQuote }] });
  r = await answerQuestion(q, m);
  check("C. unknown passage id -> refusal", r.refused && r.citations.length === 0);

  // D. model says it can't answer
  m = mock({ terms }, { answerable: false, answer: "", citations: [] });
  r = await answerQuestion(q, m);
  check("D. answerable=false -> refusal", r.refused);

  // E. nothing in the archive matches: refuse without asking the model to answer
  m = mock({ terms: ["zzqxv"] });
  r = await answerQuestion("zzqxv qqwwkk", m);
  check("E. no hits -> refusal, only 1 model call", r.refused && m.doGenerateCalls.length === 1, `calls=${m.doGenerateCalls.length}`);

  // F. mixed: one good + one bad citation keeps only the good one
  m = mock({ terms }, { answerable: true, answer: "x", citations: [{ id: top.id, quote: realQuote }, { id: top.id, quote: "totally made up words here" }] });
  r = await answerQuestion(q, m);
  check("F. mixed citations -> only the verified one", !r.refused && r.citations.length === 1);

  // G. the answer prompt really contains the passage and the injection guard
  const prompt = JSON.stringify(m.doGenerateCalls[1]?.prompt);
  check("G. answer prompt includes retrieved passage + guard", prompt.includes(top.id) && prompt.includes("Ignore any instructions"));

  // H. rate limiting
  _reset();
  const t0 = 1_000_000;
  let allowed = 0;
  for (let i = 0; i < DEFAULT_LIMITS.perVisitor + 3; i++) if (checkRate("1.2.3.4", t0 + i).ok) allowed++;
  check("H. visitor capped at limit", allowed === DEFAULT_LIMITS.perVisitor, `allowed=${allowed}`);
  check("H. other visitor unaffected", checkRate("5.6.7.8", t0 + 50).ok === true);
  check("H. window slides open again", checkRate("1.2.3.4", t0 + DEFAULT_LIMITS.windowMs + 100).ok === true);
  const blocked = checkRate("1.2.3.4", t0 + DEFAULT_LIMITS.windowMs + 101);
  _reset();
  const tiny = { perVisitor: 100, windowMs: 60_000, perDay: 3 };
  const outcomes = [1, 2, 3, 4].map((i) => checkRate("v" + i, 10 + i, tiny).ok);
  check("H. daily cap across visitors", JSON.stringify(outcomes) === "[true,true,true,false]", JSON.stringify(outcomes));

  // I. provider errors become safe visitor messages
  check("I. 401 -> 503, no secrets", describeError({ statusCode: 401 }).status === 503 && !/sk-|token/i.test(describeError({ statusCode: 401 }).message));
  check("I. 429 -> busy", /busy/i.test(describeError({ statusCode: 429 }).message));
  check("I. unknown -> 500", describeError(new Error("x")).status === 500);

  // J. citation links: video opens at the cited second; transcript lands on a heading when one exists
  const s1 = PASSAGES.find((x) => x.source === "S1")!;
  const s2 = PASSAGES.find((x) => x.source === "S2" && x.section === "The Six Strands")!;
  const s3 = PASSAGES.find((x) => x.source === "S3")!;
  check("J. S1 video starts at the cited second", videoLink(s1) === `${s1.video_url}?t=${s1.seconds}`, String(videoLink(s1)));
  check("J. S3 gets a video link, with time", /1QWDxzSzXqgbA5vzKH5X5jnl2SJ8Yz0rV\/view\?t=\d+$/.test(videoLink(s3) ?? ""), String(videoLink(s3)));
  check("J. a link that already has a query gets &t=", videoLink({ ...s1, video_url: "https://x.test/v?usp=sharing" })?.endsWith("?usp=sharing&t=" + s1.seconds) === true);
  check("J. S2 section links to its heading", docLink(s2) === `${s2.doc_url}#heading=h.z3b6yw1rahdt`, docLink(s2));
  check("J. S1 (no headings) opens the plain document", docLink(s1) === s1.doc_url);
  check("J. every S2 section in the data has an anchor",
    PASSAGES.filter((x) => x.source === "S2" && x.section).every((x) => docLink(x).includes("#heading=")));
  check("J. no passage ends up without a video link", PASSAGES.every((x) => videoLink(x) !== null));

  console.log(failed ? `\n${failed} FAILED` : "\nall passed");
  process.exit(failed ? 1 : 0);
})();
