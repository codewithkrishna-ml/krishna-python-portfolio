import { useState } from 'react';
import { ArrowUpRight, Github, Linkedin, Menu, X } from 'lucide-react';
import { SOCIAL_LINKS } from '../data/portfolioData';

const NAV_ITEMS = [
  { label: 'About', href: '#about' },
  { label: 'Forge', href: '#forge' },
  { label: 'Projects', href: '#projects' },
  { label: 'Python Lab', href: '#python' },
  { label: 'Ask AI', href: '#assistant' },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#E5E5DF] bg-[#F8F8F5]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-8 px-6 py-4">
        <a
          href="#top"
          className="font-display text-lg font-semibold tracking-tight text-[#141517] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] rounded-sm"
        >
          Krishna Raykwar
        </a>

        <nav className="hidden md:flex items-center gap-7" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-[#52565E] hover:text-[#141517] underline-offset-4 hover:underline transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] rounded-sm"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <a
            href={SOCIAL_LINKS.github}
            target="_blank"
            rel="noreferrer"
            aria-label="Krishna Raykwar GitHub profile"
            title="GitHub"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#141517] px-2.5 md:px-3.5 py-2 text-xs font-medium text-white hover:bg-[#2563EB] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2"
          >
            <Github className="h-4 w-4 md:h-3.5 md:w-3.5" aria-hidden="true" />
            <span className="hidden md:inline">GitHub</span>
            <ArrowUpRight className="hidden md:inline h-3.5 w-3.5" aria-hidden="true" />
          </a>

          <a
            href={SOCIAL_LINKS.linkedin}
            target="_blank"
            rel="noreferrer"
            aria-label="Krishna Raykwar LinkedIn profile"
            title="LinkedIn Profile"
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#0A66C2] px-2.5 md:px-3 py-2 text-xs font-medium text-white hover:bg-[#004182] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A66C2] focus-visible:ring-offset-2"
          >
            <Linkedin className="h-4 w-4 md:h-3.5 md:w-3.5" aria-hidden="true" />
            <span className="hidden lg:inline">LinkedIn</span>
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex md:hidden items-center justify-center rounded-lg border border-[#DCDCD5] bg-white p-2.5 text-[#141517] hover:bg-[#F1F1EC] transition-colors min-h-[44px] min-w-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
          >
            {mobileOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-t border-[#E5E5DF] bg-[#F8F8F5] px-6 py-4 flex flex-col gap-2"
        >
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className="py-2.5 text-sm font-medium text-[#141517] hover:text-[#2563EB] transition-colors border-b border-[#ECECE7] last:border-b-0"
            >
              {item.label}
            </a>
          ))}
          <div className="mt-2 grid grid-cols-2 gap-2">
            <a
              href={SOCIAL_LINKS.github}
              target="_blank"
              rel="noreferrer"
              onClick={() => setMobileOpen(false)}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#141517] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#2563EB] transition-colors"
            >
              <Github className="h-4 w-4" aria-hidden="true" />
              GitHub
            </a>
            <a
              href={SOCIAL_LINKS.linkedin}
              target="_blank"
              rel="noreferrer"
              onClick={() => setMobileOpen(false)}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#DCDCD5] bg-white px-4 py-2.5 text-sm font-medium text-[#141517] hover:border-[#2563EB] hover:text-[#2563EB] transition-colors"
            >
              <Linkedin className="h-4 w-4" aria-hidden="true" />
              LinkedIn
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}
