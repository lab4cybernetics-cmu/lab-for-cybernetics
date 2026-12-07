/**
 * Content for the Re-Braiding landing page (/re-braiding).
 *
 * This page is intentionally NOT Notion-backed. Per docs/SITE_ARCHITECTURE.md §5,
 * a standalone page is the sanctioned route for new sections; Notion is only needed
 * when the content must be editable by non-developers. Keeping the copy here means
 * no new NOTION_*_DB_ID and no new failure mode on a page that must stay up.
 *
 * To move any of this into Notion later, create the DB, add its ID to .env.local,
 * map a fetch function in src/lib/notion.ts, and swap the import in page.tsx.
 * The shapes below are deliberately flat so that swap is mechanical.
 */

export interface SessionMaterial {
      label: string;
      href?: string;
      pendingNote?: string;
}

export interface Session {
      number: number;
      /** URL segment under /re-braiding, e.g. "symposium-1". */
      slug: string;
      title: string;
      date: string;
      note: string;
      status: "past" | "upcoming";
      /** Prose for the detail page. Taken from "Symposium Page - Draft Content & Structure". */
      overview?: string;
      materials: SessionMaterial[];
      materialsPendingNote?: string;
}

export const SESSIONS: Session[] = [
  {
            number: 1,
            slug: "symposium-1",
            title: "The Split",
            date: "March 25, 2026",
            note: "The 1956 break between the fields",
            status: "past",
            overview:
              "Symposium #1, “The Split,” explores questions surrounding the evolving relationship between cybernetics, artificial intelligence, representation, and human-machine collaboration. This symposium establishes the foundation for the Re-Braiding Cybernetics & AI project and documents the conversations, materials, and perspectives developed during the event.",
            materials: [
              { label: "Video", href: "https://tinyurl.com/Re-Braiding-Symp1-Video" },
              {
                label: "Transcript",
                href: "https://docs.google.com/document/d/1c5fH-YNouLMUkvB0a-REDlvHgVtcD50-1AQBu-x8Z9Y/edit?tab=t.0#heading=h.xmf7ze856jrj",
              },
              {
                label: "Slides — “The Split”",
                href: "https://drive.google.com/file/d/17P2LuSm9a3HLHvpaI1UJ5drRW88gMV73/view?usp=drive_link",
              },
              {
                label: "Zoom chat",
                href: "https://docs.google.com/document/d/1iLqzTLcZgqaJyvVxzzWPAQXk-PXYJZsZrI-SbxYWPkY/edit?tab=t.0#heading=h.67eqcche8f54",
              },
              {
                label: "AI-generated synopsis",
                href: "https://docs.google.com/document/d/1Pd_7ZTnA-9FV7NKBlj84qMkWb2utBGrzWcIOxpKVrHg/edit?tab=t.0#heading=h.c8zo7z1ialb3",
              },
              {
                label: "All documentation for this session",
                href: "https://drive.google.com/drive/folders/1uVDAccpB1liluhS3ZSJqHOqz87-3codi?usp=share_link",
              },
                      ],
  },
  {
            number: 2,
            slug: "symposium-2",
            title: "Representation & Process",
            date: "June 24, 2026",
            note: "With Dr. Richard Lewis",
            status: "past",
            overview:
              "Symposium #2, “Representation & Process,” continues the exploration of cybernetic thought and artificial intelligence through the lens of representation, process, and the relationship between human and computational systems.",
            materials: [
              {
                label: "Video",
                href: "https://drive.google.com/file/d/14xqNpEd7_47Ln0DmiRZLGBxDoNEXiUlG/view?usp=drive_link",
              },
              {
                label: "Transcript",
                href: "https://docs.google.com/document/d/1-9O2gW699ZQDvBNqT4luZHEr8CfJ_7p0wYS_vNJRIPQ/edit?tab=t.0",
              },
              {
                label: "Slides — “Representation & Process”",
                href: "https://docs.google.com/presentation/d/1AKL_XmOFFb2hfIfecRScJ3dui_pzx52GyWApI_Lmj4g/edit",
              },
              {
                label: "Richard Lewis slides — “Re-Braiding Representation + Process”",
                href: "https://drive.google.com/file/d/1H3fN5jZ2B_48SfXnD6GFWC9D6BzoIdke/view?usp=drive_link",
              },
              {
                label: "Paul Pangaro slides — “Coherence → Agreement”",
                href: "https://drive.google.com/file/d/1hH5XChmLolLEq4LorkTwmB7JPew8Ma-_/view?usp=drive_link",
              },
              {
                label: "Zoom chat",
                href: "https://drive.google.com/file/d/132avS5Fq2Hdl45iWZnds3I3eILC1tYrm/view?usp=drive_link",
              },
              {
                label: "AI-generated synopsis",
                href: "https://docs.google.com/document/d/1Gm1MMFfZFPj_jGrzNIq0GZaI5X_4G6a2T9ayssHj63Q/edit?tab=t.0",
              },
              {
                label: "Related paper — Herbert Simon, “Patterned Matter That Is Mind” (1996)",
                href: "https://drive.google.com/file/d/1S-YMdxkTuJ8GNvdREuStvhl3u-dGWisM/view?usp=drive_link",
              },
              {
                label: "All documentation for this session",
                href: "https://drive.google.com/drive/folders/19t_JMgaGbJxl3vY1BZow070GxkdJqNoG?usp=drive_link",
              },
                      ],
  },
  {
            number: 3,
            slug: "symposium-3",
            title: "Learning & Knowing",
            date: "September 30, 2026",
            note: "With Andrew Barto, PhD (2024 ACM A.M. Turing Award) and Peter Cariani, PhD",
            status: "past",
            overview:
              "Symposium #3, “Learning & Knowing,” turns to how learning is understood on each side of the split — from Thorndike’s law of effect and reinforcement learning to the cybernetic account of knowing.",
            materials: [
              {
                label: "Video",
                href: "https://drive.google.com/file/d/1QWDxzSzXqgbA5vzKH5X5jnl2SJ8Yz0rV/view?usp=sharing",
              },
              {
                label: "Transcript",
                href: "https://docs.google.com/document/d/1x8xYKf8-r8MdnTC6qoZ9enr5Hya9OCEq9W-5HT0fwks/edit?tab=t.0",
              },
              {
                label: "Slides — “Learning & Knowing”",
                href: "https://docs.google.com/presentation/d/1DmnnFyJy6f3U3RY6YiGJg9AJzzvXDEGZdOZtpAMQUAY/edit?usp=drive_link",
              },
              {
                label: "Peter Cariani slides — “Cybernetics: lost forebear of today’s AIs”",
                href: "https://drive.google.com/file/d/1oB6euPSfsQx7juLukcYmw6uzfLE8ZzWR/view?usp=drive_link",
              },
              {
                label: "AI-generated synopsis",
                href: "https://docs.google.com/document/d/1sJ15QiDpill2Zt_KkZ5-F8jKeyMywd9WmRpkW9pY6Yo/edit?tab=t.0#heading=h.5mfl36a73coi",
              },
              {
                label: "All documentation for this session",
                href: "https://drive.google.com/drive/folders/1FjGafoIz087yucMSN3Bz4Aa2k2819Os5?usp=drive_link",
              },
                      ],
  },
  {
            number: 4,
            slug: "symposium-4",
            title: "Cognition & Time",
            date: "December 2, 2026",
            note: "With Paul S. Rosenbloom, PhD, Peter Cariani, PhD, and Janet Baker, PhD",
            status: "past",
            overview:
              "Symposium #4, “Cognition & Time,” takes up time as the missing dimension in accounts of mind. Paul S. Rosenbloom presents “Re-Braiding Cognition and Time,” drawing on Sigma, a deeply hybrid neuro-symbolic cognitive architecture. Peter Cariani and Janet Baker follow with “A Temporal Theory of Brain Function,” treating brains as temporal correlation machines that operate on multiplexed temporal patterns of spikes.",
            materials: [],
            materialsPendingNote:
              "Documentation for this session is compiled after the symposium and will be linked here once the recording and transcript are published.",
  },
  ];

export interface ExhibitStrand {
      label: string;
      title: string;
}

export const EXHIBIT_STRANDS: ExhibitStrand[] = [
  { label: "Strand pair 1", title: "Representation & Process" },
  { label: "Strand pair 2", title: "Learning & Knowing" },
  { label: "Strand pair 3", title: "Cognition & Time" },
  { label: "Closing", title: "Wrap-up case" },
  ];

export const MAILING_LISTS = [
  {
            name: "Announcements",
            detail: "Session invites, dates, and news. Low volume.",
  },
  {
            name: "Conversations",
            detail: "Ongoing discussion between sessions, seeded with prompts from each symposium.",
  },
  ];

export const REGISTRATION_FORM_URL = "https://forms.gle/Fstt11ofwMKdLVge8";

export interface Curator {
      name: string;
      email: string;
}

export const CURATORS: Curator[] = [
  { name: "Paul Pangaro, PhD", email: "ppangaro@cmu.edu" },
  { name: "Jill Fain Lehman, PhD", email: "jfl@andrew.cmu.edu" },
  ];

export const NEXT_SESSION = SESSIONS.find((s) => s.status === "upcoming");
