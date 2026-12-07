/**
 * One symposium's own archive page.
 *
 * Overview, then the materials from the session itself: recording, transcript,
 * slides, chat, summary. The draft-content doc also listed Documentation, Meta
 * & Context and References sections; those were dropped because there is no
 * content for them and an empty heading tells the reader nothing.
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
    items,
    pendingNote,
}: {
    heading: string;
    items: SessionMaterial[];
    pendingNote?: string;
}) {
    // An empty heading tells the reader nothing. A section appears only when it
    // has material, or a note that actually says something (e.g. "published
    // after the session"). Otherwise it stays off the page until there is content.
    if (items.length === 0 && !pendingNote) return null;

    return (
        <section className="border-t border-neutral-200 pt-[24px]">
            <h3 className="font-special-condensed text-[20px] uppercase leading-none tracking-normal text-brand-grey">
                {heading}
            </h3>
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
                    heading="Materials"
                    items={session.materials}
                    pendingNote={session.materialsPendingNote}
                />
            </div>
        </div>
    );
}
