/**
 * The "Watch, read, revisit" archive on /re-braiding.
 *
 * Each symposium is rendered in the same shape — materials, documentation
 * and context — so a session with nothing compiled yet still shows its
 * headings with the pending note from src/lib/rebraiding-data.ts rather
 * than disappearing.
 */

import type { Session, SessionMaterial } from "@/lib/rebraiding-data";

function MaterialList({
    label,
    items,
    pendingNote,
}: {
    label: string;
    items: SessionMaterial[];
    pendingNote?: string;
}) {
    const hasItems = items.length > 0;
    if (!hasItems && !pendingNote) return null;

    return (
        <div className="min-w-0 flex-1">
            <h4 className="font-special-condensed text-[16px] uppercase leading-none tracking-normal text-brand-grey">
                {label}
            </h4>
            {hasItems ? (
                <ul className="mt-[10px] flex flex-col gap-[6px]">
                    {items.map((item, i) => (
                        <li key={`${item.label}-${i}`} className="text-[14px] leading-snug">
                            {item.href ? (
                                <a
                                    href={item.href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-brand-dark underline decoration-1 hover:text-brand-blue"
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
                <p className="mt-[10px] text-[14px] leading-snug text-neutral-500">{pendingNote}</p>
            )}
        </div>
    );
}

export function SessionArchive({ sessions }: { sessions: Session[] }) {
    if (sessions.length === 0) return null;

    return (
        <div className="flex flex-col gap-[24px]">
            {sessions.map((session) => (
                <article
                    key={session.number}
                    className="border-t border-neutral-200 pt-[24px] first:border-t-0 first:pt-0"
                >
                    <header className="flex flex-wrap items-baseline gap-x-[12px] gap-y-[4px]">
                        <h3 className="font-special-condensed text-[24px] uppercase leading-none tracking-normal text-brand-dark">
                            {`#${session.number} ${session.title}`}
                        </h3>
                        <span className="text-[14px] leading-snug text-neutral-600">{session.date}</span>
                        {session.status === "upcoming" && (
                            <span className="font-special-condensed text-[14px] uppercase leading-none tracking-normal text-brand-blue">
                                Upcoming
                            </span>
                        )}
                    </header>

                    <p className="mt-[6px] text-[14px] leading-snug text-neutral-600">{session.note}</p>

                    <div className="mt-[16px] flex flex-col gap-[16px] md:flex-row md:gap-[32px]">
                        <MaterialList
                            label="Materials"
                            items={session.materials}
                            pendingNote={session.materialsPendingNote}
                        />
                        <MaterialList
                            label="Documentation"
                            items={session.documentation}
                            pendingNote={session.documentationPendingNote}
                        />
                        <MaterialList
                            label="Context"
                            items={session.context}
                            pendingNote={session.contextPendingNote}
                        />
                    </div>
                </article>
            ))}
        </div>
    );
}
