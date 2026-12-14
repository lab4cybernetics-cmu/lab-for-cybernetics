"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CURATORS } from "@/lib/rebraiding-data";

interface Citation {
  id: string;
  speaker: string;
  symposium: string;
  timestamp: string;
  section: string | null;
  quote: string;
  doc_url: string;
  video_url: string | null;
}

interface Result {
  refused: boolean;
  answer: string;
  citations: Citation[];
}

const EXAMPLES = [
  "Where did someone discuss representation?",
  "What did Andrew Barto say about learning from trial and error?",
  "Which parts relate to cybernetics concepts missing in modern AI?",
  "Which speakers talked about feedback?",
];

/** Where "Send feedback" goes. Change this one line to send it somewhere else. */
const FEEDBACK_EMAIL = CURATORS[0].email;

const INPUT_ID = "braid-question";

/** File names keep to letters, digits, spaces and . _ - so every OS accepts them. */
function safeFileName(s: string): string {
  return s.replace(/[^\p{L}\p{N} ._-]+/gu, " ").replace(/\s+/g, " ").trim().slice(0, 90);
}

/** "Braid - Where did someone discuss representation - 2026-12-14" */
function defaultTitle(question: string): string {
  const words = question.split(/\s+/).slice(0, 8).join(" ");
  const day = new Date().toLocaleDateString("en-CA"); // YYYY-MM-DD, local time
  return safeFileName(`Braid - ${words} - ${day}`);
}

function toMarkdown(title: string, question: string, result: Result): string {
  const lines = [`# ${title}`, "", `**Question:** ${question}`, "", `**Answer:** ${result.answer}`, ""];
  if (result.citations.length > 0) {
    lines.push("## Sources", "");
    result.citations.forEach((c, i) => {
      lines.push(`${i + 1}. \u201c${c.quote}\u201d`);
      lines.push(`   ${c.speaker}, ${c.symposium}, ${c.timestamp}${c.section ? `, ${c.section}` : ""}`);
      lines.push(`   Transcript: ${c.doc_url}`);
      if (c.video_url) lines.push(`   Video: ${c.video_url}`);
      lines.push("");
    });
  }
  lines.push(
    "_From Braid, the Re-Braiding symposium archive assistant. Transcripts are machine-transcribed and lightly edited; check the linked source before quoting anyone._",
    ""
  );
  return lines.join("\n");
}

type SavePicker = (options: {
  suggestedName: string;
  startIn: string;
  types: { description: string; accept: Record<string, string[]> }[];
}) => Promise<{ createWritable(): Promise<{ write(data: string): Promise<void>; close(): Promise<void> }> }>;

/** Saves the file. Chrome and Edge open a Save dialog (Downloads first, name editable); other browsers download it directly. */
async function saveMarkdown(fileName: string, text: string) {
  const picker = (window as unknown as { showSaveFilePicker?: SavePicker }).showSaveFilePicker;
  if (typeof picker === "function") {
    try {
      const handle = await picker({
        suggestedName: `${fileName}.md`,
        startIn: "downloads",
        types: [{ description: "Markdown", accept: { "text/markdown": [".md"] } }],
      });
      const w = await handle.createWritable();
      await w.write(text);
      await w.close();
      return;
    } catch (e) {
      if (e instanceof DOMException && e.name === "AbortError") return; // closed the dialog
      // anything else (e.g. embedded frame): fall through to a plain download
    }
  }
  const url = URL.createObjectURL(new Blob([text], { type: "text/markdown;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `${fileName}.md`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

/** A mailto link has a practical length limit, so the answer is shortened until the whole link fits. */
function feedbackHref(question: string, result: Result): string {
  const sources = result.citations.map((c) => c.id).join(", ") || "none";
  for (const max of [600, 300, 120, 0]) {
    const answer = result.answer.length > max ? `${result.answer.slice(0, max).trim()}\u2026` : result.answer;
    const body = [
      `Question: ${question}`,
      "",
      `Braid's answer${result.refused ? " (it declined to answer)" : ""}: ${max === 0 ? "(omitted for length)" : answer}`,
      "",
      `Sources: ${sources}`,
      "",
      "My feedback:",
      "",
    ].join("\n");
    const href = `mailto:${FEEDBACK_EMAIL}?subject=${encodeURIComponent(`Braid feedback: ${question.slice(0, 80)}`)}&body=${encodeURIComponent(body)}`;
    if (href.length <= 1800 || max === 0) return href;
  }
  return `mailto:${FEEDBACK_EMAIL}`;
}

export function BraidChat() {
  const [question, setQuestion] = useState("");
  const [asked, setAsked] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function ask(q: string) {
    const text = q.trim();
    if (text.length < 3 || loading) return;
    setLoading(true);
    setError("");
    setResult(null);
    setAsked(text);
    try {
      const res = await fetch("/api/braid", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: text }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error ?? "Something went wrong.");
      setResult(data as Result);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  function newPrompt() {
    setQuestion("");
    setAsked("");
    setResult(null);
    setError("");
    document.getElementById(INPUT_ID)?.focus();
  }

  const canReset = question !== "" || result !== null || error !== "";

  return (
    <div className="mx-auto w-full max-w-3xl space-y-8">
      <div className="space-y-3">
        <div className="flex justify-end">
          <Button type="button" variant="outline" size="sm" onClick={newPrompt} disabled={!canReset || loading}>
            New prompt
          </Button>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            ask(question);
          }}
          className="flex flex-col gap-3 sm:flex-row"
        >
          <Input
            id={INPUT_ID}
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask about the Re-Braiding symposia…"
            maxLength={500}
            aria-label="Your question"
            className="flex-1"
          />
          <Button type="submit" disabled={loading || question.trim().length < 3}>
            {loading ? "Searching…" : "Ask Braid"}
          </Button>
        </form>
      </div>

      {!result && !loading && !error && (
        <div className="flex flex-wrap gap-2">
          {EXAMPLES.map((ex) => (
            <button
              key={ex}
              type="button"
              onClick={() => {
                setQuestion(ex);
                ask(ex);
              }}
              className="rounded-full border border-current/20 px-3 py-1 text-left text-sm hover:bg-black/5"
            >
              {ex}
            </button>
          ))}
        </div>
      )}

      {error && (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}

      {result && (
        <section aria-live="polite" className="space-y-6">
          <p className="text-sm opacity-60">{asked}</p>
          <p className="text-lg leading-relaxed">{result.answer}</p>

          {result.citations.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-sm font-semibold uppercase tracking-wide opacity-70">Sources</h3>
              <ol className="space-y-3">
                {result.citations.map((c, i) => (
                  <li key={`${c.id}-${i}`} className="border-l-2 border-current/30 pl-4">
                    <p className="text-sm leading-relaxed">&ldquo;{c.quote}&rdquo;</p>
                    <p className="mt-1 text-xs opacity-70">
                      {c.speaker} · {c.symposium} · {c.timestamp}
                      {c.section ? ` · ${c.section}` : ""}
                    </p>
                    <p className="mt-1 text-xs">
                      <a href={c.doc_url} target="_blank" rel="noopener noreferrer" className="underline">
                        Transcript
                      </a>
                      {c.video_url && (
                        <>
                          {" · "}
                          <a href={c.video_url} target="_blank" rel="noopener noreferrer" className="underline">
                            Video
                          </a>
                        </>
                      )}
                    </p>
                  </li>
                ))}
              </ol>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
            {!result.refused && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  const title = defaultTitle(asked);
                  void saveMarkdown(title, toMarkdown(title, asked, result));
                }}
              >
                Download question and answer
              </Button>
            )}
            <a href={feedbackHref(asked, result)} className="underline">
              Send feedback on this answer
            </a>
          </div>
        </section>
      )}

      <p className="text-xs opacity-60">
        Braid answers only from the symposium transcripts, which are machine-transcribed and lightly edited. Check the
        linked source before quoting anyone.
      </p>
    </div>
  );
}
