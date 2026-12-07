/**
 * One symposium's own archive page.
 *
 * The five sections come from "Symposium Page — Draft Content & Structure":
 * Overview, Key Materials, Documentation, Meta & Context, and References /
 * Speaker Materials. Every symposium renders the same five, so a session with
 * nothing compiled yet shows its heading and a pending note rather than
 * disappearing — "a self-contained archive while maintaining a consistent
 * structure across symposium iterations".
 */

import { TitleBar } from "@/components/title-bar";
import { SESSIONS, type SessionMaterial } from "@/lib/rebraiding-data";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

export function generateStaticParams() {
    return SESSIONS.map((session) => ({ symposium: session.slug }));
}

export async function generateMetadata({
    params,
}: {
    params: Promise<{ symposium: string }>;
}) {
    const { symposium } = await params;
    const session = SESSIONS.find((s) => s.slug === symposium);
    if (!session) return {};
    return {
        title: `Symposium #${session.number}: ${session.title} — Laboratory for Cybernetics`,
        description: session.overview ?? session.note,
    };
}

function MaterialSection({
    heading,
    blurb,
    items,
    pendingNote,
}: {
    heading: string;
    blurb?: string;
    items: SessionMaterial[];
    pendingNote?: string;
}) {
    return (
        <section className="border-t border-neutral-200 pt-[24px]">
            <h3 className="font-special-condensed text-[20px] uppercase leading-none tracking-normal text-brand-grey">
                {heading}
            </h3>
            {blurb && (
                <p className="mt-[10px] max-w-[65ch] text-sm leading-snug text-neutral-600">{blurb}</p>
            )}
            {items.length > 0 ? (
                <ul className="mt-[14px] flex flex-col gap-[8px]">
                    {items.map((item, i) => (
                        <li key={`${item.label}-${i}`} className="leading-snug">
                            {item.href ? (
                                <a
                                    href={item.href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="underline decoration-1 hover:text-brand-blue"
                                >
                                    {item.label}
                                </a>
                            ) : (
                                <span className="text-neutral-600">
                                    {item.label}
                                    {item.pendingNote ? ` — ${item.pendingNote}` : ""}
                                </span>
                            )}
                        </li>
                    ))}
                </ul>
            ) : (
                <p className="mt-[14px] text-sm leading-snug text-neutral-500">{pendingNote}</p>
            )}
        </section>
    );
}

export default async function SymposiumPage({
    params,
}: {
    params: Promise<{ symposium: string }>;
}) {
    const { symposium } = await params;
    const session = SESSIONS.find((s) => s.slug === symposium);
    if (!session) notFound();

    return (
        <div className="space-y-0 pb-20">
            <TitleBar
                title={`Symposium #${session.number}: ${session.title}`}
                description={
                    <div className="space-y-1">
                        <div className="font-medium">{session.date}</div>
                        <div>{session.note}</div>
                    </div>
                }
            />

            <Link
                href="/re-braiding"
                className="mb-[var(--sys-padding)] inline-flex items-center gap-1.5 text-sm font-medium text-[#4a90ad] transition-colors hover:text-[#2f6d85]"
            >
                <ArrowLeft className="h-[0.9em] w-[0.9em]" strokeWidth={2.5} />
                All symposia
            </Link>

            <div className="flex flex-col gap-[24px]">
                {session.overview && (
                    <section>
                        <h3 className="font-special-condensed text-[20px] uppercase leading-none tracking-normal text-brand-grey">
                            Overview
                        </h3>
                        <p className="mt-[14px] max-w-[65ch] leading-relaxed">{session.overview}</p>
                    </section>
                )}

                <MaterialSection
                    heading="Key materials"
                    blurb="The recording, transcript, slides and summary from the session itself."
                    items={session.materials}
                    pendingNote={session.materialsPendingNote}
                />

                <MaterialSection
                    heading="Documentation"
                    blurb="Supporting documentation on how the session was organised and what it covered."
                    items={session.documentation}
                    pendingNote={session.documentationPendingNote}
                />

                <MaterialSection
                    heading="Meta & context"
                    blurb="Background on the Re-Braiding Cybernetics & AI project as a whole."
                    items={session.context}
                    pendingNote={session.contextPendingNote}
                />

                <MaterialSection
                    heading="References & speaker materials"
                    blurb="Speaker decks and historical reference material connected to this session."
                    items={session.references}
                    pendingNote={session.referencesPendingNote}
                />
            </div>
        </div>
    );
}
