/**
 * A titled link block used by /re-braiding for its calls to action
 * ("Register for Symposium #4", "Sign up for the mailing lists", ...).
 *
 * Styling follows the action blocks already used elsewhere on the site
 * (see src/components/block-renderer.tsx): a filled rectangle, condensed
 * uppercase title, arrow on the right, square corners on hover.
 */

export type ActionBlockTone = "blue" | "tan";

export interface ActionBlockProps {
    /** Condensed uppercase label, e.g. "Join the conversation". */
    title: string;
    /** Destination. An in-page anchor ("#next") or a full URL. */
    href: string;
    /** Background colour. Defaults to "blue". */
    tone?: ActionBlockTone;
    /** Optional sentence shown under the title, in sentence case. */
    description?: string;
    /** Open in a new tab. Inferred from href when not given. */
    external?: boolean;
}

const TONES: Record<ActionBlockTone, string> = {
    blue: "bg-[#95cee9] hover:bg-[#8ac1da]",
    tan: "bg-brand-tan hover:bg-[#ece9db]",
};

export function ActionBlock({
    title,
    href,
    tone = "blue",
    description,
    external,
}: ActionBlockProps) {
    const isExternal = external ?? /^https?:\/\//i.test(href);

    return (
        <a
            href={href}
            {...(isExternal ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            className={`group flex w-full items-center justify-between gap-[16px] rounded-[6px] px-[20px] py-[14px] text-brand-dark transition-all duration-300 hover:rounded-none ${TONES[tone]}`}
        >
            <span className="min-w-0">
                <span className="block font-special-condensed text-[20px] uppercase leading-none tracking-normal">
                    {title}
                </span>
                {description && (
                    <span className="mt-[8px] block font-sans text-[14px] leading-snug opacity-80">
                        {description}
                    </span>
                )}
            </span>
            <span
                aria-hidden="true"
                className="shrink-0 font-special-condensed text-[20px] leading-none transition-transform duration-300 group-hover:translate-x-[3px]"
            >
                &rarr;
            </span>
        </a>
    );
}
