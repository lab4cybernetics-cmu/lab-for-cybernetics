import type { Metadata } from "next";
import { Inter, Special_Gothic_Condensed_One } from "next/font/google";
import { ArrowRight } from "lucide-react";
import "./globals.css";
import { CoverImage } from "@/components/cover-image";
import { fetchPageBlocks } from "@/lib/notion";
import { BlockRenderer } from "@/components/block-renderer";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const specialGothicCondensed = Special_Gothic_Condensed_One({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-special-condensed",
});

export const metadata: Metadata = {
  title: "Laboratory for Cybernetics",
  description: "Carnegie Mellon — Architecture",
  icons: {
    icon: "/icon.png",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const homePageId = process.env.NOTION_HOME_PAGE_ID;
  const blocks = homePageId ? await fetchPageBlocks(homePageId) : [];

  // Find footer content (Heading 4 named "footer" and subsequent blocks)
  let footerBlocks: any[] = [];
  let foundFooter = false;
  for (const block of blocks) {
    const text = (block as any)[block.type]?.rich_text
      ?.map((t: any) => t.plain_text)
      .join("") ?? "";

    if (block.type === "heading_4" && text.toLowerCase().trim() === "footer") {
      foundFooter = true;
      continue;
    }

    if (foundFooter) {
      if (block.type.startsWith("heading_")) break;
      footerBlocks.push(block);
    }
  }
  return (
    <html lang="en">
      <body className={`${inter.variable} ${specialGothicCondensed.variable} font-sans antialiased text-sys-normal`}>
        <div className="w-full px-[var(--sys-padding)]">
          {/* Header */}
          <header className="pt-[var(--sys-padding)] pb-[var(--sys-padding)] flex flex-col md:flex-row justify-between items-start md:items-end gap-[var(--sys-padding)]">
            <div className="flex flex-col md:flex-row items-start md:items-end gap-[16px]">
              <div className="flex flex-col items-start leading-tight">
                <a href="/" className="group tracking-tight">
                  <h1 className="text-[13px] md:text-sys-top-left font-medium text-brand-blue underline decoration-1 cursor-pointer">Laboratory <em>for</em> Cybernetics</h1>
                </a>
                <h2 className="text-[13px] md:text-sys-top-left font-medium text-neutral-900 mt-0.5 tracking-tight">Carnegie Mellon—Architecture</h2>
              </div>
              <div className="hidden md:block w-[1px] bg-brand-dark self-stretch"></div>
              <div className="flex flex-col items-start leading-tight">
                <div className="text-[13px] md:text-sys-top-left font-bold text-brand-dark tracking-tight">
                  Paul Pangaro <span className="font-normal text-brand-dark mx-1">|</span> <a href="mailto:ppangaro@cmu.edu" className="font-normal text-brand-blue underline decoration-1">ppangaro@cmu.edu</a>
                </div>
                <div className="text-[13px] md:text-sys-top-left font-normal text-brand-dark mt-0.5 tracking-tight">Director, Laboratory <em>for</em> Cybernetics</div>
              </div>
            </div>

            <nav className="flex flex-wrap w-full md:w-auto justify-start md:justify-end md:text-right gap-x-[16px] gap-y-[8px] md:gap-[24px] text-[16px] md:text-sys-nav font-normal items-end">
              <a href="/news" className="group flex items-center hover:text-[#90cde8] transition-all duration-300">
                <span data-text="News" className="after:content-[attr(data-text)] after:block after:font-medium after:invisible after:h-0 after:overflow-hidden group-hover:font-medium group-hover:underline decoration-1 underline-offset-2 transition-all duration-300">
                  News
                </span>
                <ArrowRight className="w-[0.9em] h-[0.9em] ml-1 opacity-0 group-hover:opacity-100 transition-all duration-300 group-hover:-rotate-45" strokeWidth={2.5} />
              </a>
              <a href="/course-info" className="group flex items-center hover:text-[#90cde8] transition-all duration-300">
                <span data-text="Course" className="after:content-[attr(data-text)] after:block after:font-medium after:invisible after:h-0 after:overflow-hidden group-hover:font-medium group-hover:underline decoration-1 underline-offset-2 transition-all duration-300">
                  Course
                </span>
                <ArrowRight className="w-[0.9em] h-[0.9em] ml-1 opacity-0 group-hover:opacity-100 transition-all duration-300 group-hover:-rotate-45" strokeWidth={2.5} />
              </a>
              <a href="/lab-prize" className="group flex items-center hover:text-[#90cde8] transition-all duration-300">
                <span data-text="Cybernetics Prize" className="after:content-[attr(data-text)] after:block after:font-medium after:invisible after:h-0 after:overflow-hidden group-hover:font-medium group-hover:underline decoration-1 underline-offset-2 transition-all duration-300">
                  Cybernetics Prize
                </span>
                <ArrowRight className="w-[0.9em] h-[0.9em] ml-1 opacity-0 group-hover:opacity-100 transition-all duration-300 group-hover:-rotate-45" strokeWidth={2.5} />
              </a>
              <div className="basis-full h-0 md:hidden" />
              <a href="/re-braiding" className="group flex items-center hover:text-[#90cde8] transition-all duration-300">
                <span data-text="Re-Braiding" className="after:content-[attr(data-text)] after:block after:font-medium after:invisible after:h-0 after:overflow-hidden group-hover:font-medium group-hover:underline decoration-1 underline-offset-2 transition-all duration-300">
                  Re-Braiding
                </span>
                <ArrowRight className="w-[0.9em] h-[0.9em] ml-1 opacity-0 group-hover:opacity-100 transition-all duration-300 group-hover:-rotate-45" strokeWidth={2.5} />
              </a>
              <a href="/projects" className="group flex items-center hover:text-[#90cde8] transition-all duration-300">
                <span data-text="Projects" className="after:content-[attr(data-text)] after:block after:font-medium after:invisible after:h-0 after:overflow-hidden group-hover:font-medium group-hover:underline decoration-1 underline-offset-2 transition-all duration-300">
                  Projects
                </span>
                <ArrowRight className="w-[0.9em] h-[0.9em] ml-1 opacity-0 group-hover:opacity-100 transition-all duration-300 group-hover:-rotate-45" strokeWidth={2.5} />
              </a>
              <a href="/people" className="group flex items-center hover:text-[#90cde8] transition-all duration-300">
                <span data-text="People" className="after:content-[attr(data-text)] after:block after:font-medium after:invisible after:h-0 after:overflow-hidden group-hover:font-medium group-hover:underline decoration-1 underline-offset-2 transition-all duration-300">
                  People
                </span>
                <ArrowRight className="w-[0.9em] h-[0.9em] ml-1 opacity-0 group-hover:opacity-100 transition-all duration-300 group-hover:-rotate-45" strokeWidth={2.5} />
              </a>
              <a href="/matching" className="group flex items-center hover:text-[#90cde8] transition-all duration-300">
                <span data-text="Collaboration" className="after:content-[attr(data-text)] after:block after:font-medium after:invisible after:h-0 after:overflow-hidden group-hover:font-medium group-hover:underline decoration-1 underline-offset-2 transition-all duration-300">
                  Collaboration
                </span>
                <ArrowRight className="w-[0.9em] h-[0.9em] ml-1 opacity-0 group-hover:opacity-100 transition-all duration-300 group-hover:-rotate-45" strokeWidth={2.5} />
              </a>
            </nav>
          </header>
        </div>

        {/* Cover Image (Dynamic client component handles tiling and filters per-page) */}
        <CoverImage />

        {/* Pages render their own TitleBars now */}

        <div className="w-full px-[var(--sys-padding)]">
          <main className="pb-20 text-sys-normal tracking-normal leading-[1.12] max-w-[var(--sys-body-width)]">
            {children}
          </main>

          <footer className="pt-8 pb-12 mt-12 border-t border-neutral-300 flex flex-col gap-2 text-[13px] text-brand-grey max-w-[var(--sys-body-width)]">
            {footerBlocks.length > 0 ? (
              <div className="dynamic-footer-content">
                {footerBlocks.map((block) => (
                  <BlockRenderer key={block.id} block={block} compact={true} />
                ))}
              </div>
            ) : (
              <>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span>Copyright © {new Date().getFullYear()}</span>
                  <span className="hidden sm:inline">|</span>
                  <span>Laboratory for Cybernetics, Carnegie Mellon University</span>
                  <span className="hidden sm:inline">|</span>
                  <a href="/docs.html" target="_blank" rel="noopener noreferrer" className="hover:text-brand-dark transition-colors">Developer Docs</a>
                </div>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span>Powered by Next.js & Notion.</span>
                </div>
              </>
            )}
          </footer>
        </div>
      </body>
    </html>
  );
}
