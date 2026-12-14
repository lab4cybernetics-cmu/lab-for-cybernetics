/**
 * Builds the links shown with a citation.
 *
 * - Video: Drive's player starts at `?t=<seconds>`, and every passage stores
 *   its timestamp in seconds, so the link can open at the cited moment.
 * - Transcript: a Google Doc can only be linked to a *heading*, not to a line.
 *   Only Symposium #2's transcript has real heading styles, so only its
 *   sections can be linked; the others open the top of the document and the
 *   quote is shown beside the link so the reader can find it.
 *
 * Passages are never edited for this. passages.json stays as the ingest
 * script writes it, and the links are derived here.
 */

/** Used when a passage has no video of its own (Symposium #3 was ingested without one). */
const VIDEO_BY_SOURCE: Record<string, string> = {
  S3: "https://drive.google.com/file/d/1QWDxzSzXqgbA5vzKH5X5jnl2SJ8Yz0rV/view",
};

/**
 * Heading ids copied from the transcript Google Docs (paragraphStyle.headingId).
 * Keyed by source, then by the passage's `section` text. If a transcript is
 * rebuilt the ids change and this table must be regenerated.
 */
const HEADING_BY_SECTION: Record<string, Record<string, string>> = {
  S2: {
    "The Six Strands": "h.z3b6yw1rahdt",
    "Computation, Representation & Process": "h.7ioj0e7r9bi",
    "Paul Pangaro: A Cybernetic Response": "h.jl241gckp6be",
    Discussion: "h.m5z6jqrquds8",
  },
};

interface Linkable {
  source: string;
  seconds: number;
  section: string | null;
  doc_url: string;
  video_url: string | null;
}

export function videoLink(p: Linkable): string | null {
  const base = p.video_url ?? VIDEO_BY_SOURCE[p.source] ?? null;
  if (!base) return null;
  const t = Math.max(0, Math.floor(p.seconds));
  return `${base}${base.includes("?") ? "&" : "?"}t=${t}`;
}

export function docLink(p: Linkable): string {
  const id = p.section ? HEADING_BY_SECTION[p.source]?.[p.section] : undefined;
  return id ? `${p.doc_url}#heading=${id}` : p.doc_url;
}
