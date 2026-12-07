/**
 * Re-Braiding hub — the "Symposiums" page from "Symposium & Prize Page Mockup
 * on the L4C website" (July 2026): a header band, a Featured Symposia card grid
 * where each card links to that symposium's own page, and the Braid panel.
 *
 * Mirrors the structure already used by /lab-prize: a hub of cards over
 * per-topic sub-pages, rather than one long scrolling page.
 */

import { TitleBar } from "@/components/title-bar";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { BraidPanel } from "@/components/rebraiding/braid-panel";
import { ActionBlock } from "@/components/rebraiding/action-block";
import {
    SESSIONS,
    INSIGHTS,
    CURATORS,
    REGISTRATION_FORM_URL,
} from "@/lib/rebraiding-data";
import { ArrowRight } from "lucide-react";
import Link from "next/link";

export const metadata = {
    title: "Re-Braiding Project: Symposia & Exhibit — Laboratory for Cybernetics",
    description:
        "An archive of the Re-Braiding Cybernetics & AI symposia: recordings, transcripts, slides and supporting materials.",
};

function Section({ heading, children }: { heading: string; children?: React.ReactNode }) {
    return (
        <section className="mb-[var(--sys-padding)]">
            <h3 className="mb-[18px] font-special-condensed text-[20px] uppercase leading-none tracking-normal text-brand-grey">
                {heading}
            </h3>
            {children}
        </section>
    );
}

export default function ReBraidingHubPage() {
    return (
        <div className="space-y-0 pb-20">
            <TitleBar
                title="Re-Braiding Project: Symposia & Exhibit"
                description={
                    <div className="space-y-3">
                        <div className="font-medium">
                            Laboratory for Cybernetics Re-Braiding Project Archive
                        </div>
                        <p>
                            This archive preserves the events and presentations, documentation and
                            supporting materials from the entire Re-Braiding Cybernetics &amp; AI
                            Project.
                        </p>
                        <p>
                            Each symposium is organized as a self-contained archive while
                            maintaining a consistent structure across symposium iterations.
                        </p>
                    </div>
                }
            />

            <Section heading="Featured symposia">
                <div className="grid grid-cols-1 gap-[var(--sys-padding)] md:grid-cols-3">
                    {SESSIONS.map((session) => (
                        <Link
                            key={session.slug}
                            href={`/re-braiding/${session.slug}`}
                            className="group block h-full"
                        >
                            <Card className="flex h-full flex-col transition-colors hover:border-neutral-400">
                                <CardHeader>
                                    <div className="flex items-center gap-2">
                                        <span className="bg-[#95cee9] px-[6px] py-[2px] font-special-condensed text-[13px] uppercase leading-none tracking-normal text-brand-dark">
                                            {`Symposium #${session.number}`}
                                        </span>
                                        {session.status === "upcoming" && (
                                            <span className="font-special-condensed text-[13px] uppercase leading-none tracking-normal text-brand-blue">
                                                Upcoming
                                            </span>
                                        )}
                                    </div>
                                    <CardTitle className="text-lg leading-tight decoration-neutral-400 decoration-1 underline-offset-4 group-hover:underline">
                                        {session.title}
                                    </CardTitle>
                                    <p className="text-sm text-neutral-500">{session.date}</p>
                                </CardHeader>
                                <CardContent className="flex flex-grow flex-col justify-between gap-4">
                                    <p className="text-sm leading-snug text-neutral-600">{session.note}</p>
                                    <div className="flex items-center gap-1.5 text-sm font-medium text-[#4a90ad] transition-colors group-hover:text-[#2f6d85]">
                                        View symposium
                                        <ArrowRight className="h-[0.9em] w-[0.9em]" strokeWidth={2.5} />
                                    </div>
                                </CardContent>
                            </Card>
                        </Link>
                    ))}
                </div>
            </Section>

            <Section heading="Unspoken continuities">
                <p className="mb-[18px] max-w-[65ch] text-sm leading-snug text-neutral-600">
                    Questions the sessions actually surfaced — the things neither field expected to
                    still have in common. This list changes as the series goes on.
                </p>
                <ul className="flex flex-col gap-[14px]">
                    {INSIGHTS.map((insight) => {
                        const session = SESSIONS.find((s) => s.number === insight.sessionNumber);
                        return (
                            <li
                                key={insight.question}
                                className="border-t border-neutral-200 pt-[14px] first:border-t-0 first:pt-0"
                            >
                                <p className="leading-snug">{insight.question}</p>
                                {session && (
                                    <p className="mt-1 text-xs text-neutral-500">
                                        {`Raised in Symposium #${session.number} · `}
                                        <Link
                                            href={`/re-braiding/${session.slug}`}
                                            className="underline decoration-1 hover:text-brand-blue"
                                        >
                                            go to the session
                                        </Link>
                                    </p>
                                )}
                            </li>
                        );
                    })}
                </ul>
            </Section>

            <Section heading="Ask the archive">
                <BraidPanel />
            </Section>

            <Section heading="Take part">
                <div className="grid grid-cols-1 gap-[12px] md:grid-cols-2">
                    <ActionBlock
                        title="Join the conversation"
                        href={REGISTRATION_FORM_URL}
                        tone="blue"
                        description="Open discussion between sessions, by email. Everyone welcome — you do not need to have attended."
                        external
                    />
                    <ActionBlock
                        title="Register for future symposia"
                        href={REGISTRATION_FORM_URL}
                        tone="tan"
                        description="One form covers the announcements list and future sessions. Online and free."
                        external
                    />
                </div>
                <p className="mt-[18px] text-sm leading-snug text-neutral-600">
                    {"Curated by "}
                    {CURATORS.map((curator, i) => (
                        <span key={curator.email}>
                            {i > 0 && " and "}
                            <a
                                href={`mailto:${curator.email}`}
                                className="underline decoration-1 hover:text-brand-blue"
                            >
                                {curator.name}
                            </a>
                        </span>
                    ))}
                    .
                </p>
            </Section>
        </div>
    );
}
