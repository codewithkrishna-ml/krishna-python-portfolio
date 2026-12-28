import type { ReactNode } from 'react';

interface JourneyTool {
  name: string;
  role: string;
  accentColor: string;
  icon: ReactNode;
}

const JOURNEY_TOOLS: JourneyTool[] = [
  {
    name: 'Python',
    role: 'Core Language',
    accentColor: '#3776AB',
    icon: (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 3c-3 0-4.5 1.3-4.5 3.5V9h5v1.2H6.5C4.3 10.2 3 11.7 3 14.5S4.3 18.8 6.5 18.8H8v-2.3c0-1.9 1.4-3.3 3.5-3.3h4.2c1.6 0 2.8-1.1 2.8-2.7V6.5C18.5 4.3 16 3 12 3z" />
        <path d="M12 21c3 0 4.5-1.3 4.5-3.5V15h-5v-1.2h6c2.2 0 3.5-1.5 3.5-4.3s-1.3-4.3-3.5-4.3H16v2.3c0 1.9-1.4 3.3-3.5 3.3H8.3c-1.6 0-2.8 1.1-2.8 2.7v4c0 2.2 2.5 3.5 6.5 3.5z" />
      </svg>
    ),
  },
  {
    name: 'VS Code',
    role: 'Code Editor',
    accentColor: '#007ACC',
    icon: (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M16.5 3.5L21 5.7v12.6l-4.5 2.2L3 12l13.5-8.5z" />
        <path d="M16.5 3.5v17" />
        <path d="M7 9l9.5 6" />
        <path d="M7 15l9.5-6" />
      </svg>
    ),
  },
  {
    name: 'Replit',
    role: 'Cloud IDE',
    accentColor: '#F26207',
    icon: (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="4" y="4" width="7" height="5" rx="1" />
        <rect x="11" y="9" width="9" height="6" rx="1" />
        <rect x="4" y="15" width="7" height="5" rx="1" />
      </svg>
    ),
  },
  {
    name: 'Google AI Studio',
    role: 'AI Workspace',
    accentColor: '#2563EB',
    icon: (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="4" y="4" width="16" height="16" rx="3" />
        <path d="M9 15l3-6 3 6" />
        <path d="M10 13h4" />
      </svg>
    ),
  },
  {
    name: 'Gemini',
    role: 'AI Assistant',
    accentColor: '#1A73E8',
    icon: (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 3c.6 4.7 4.3 8.4 9 9-4.7.6-8.4 4.3-9 9-.6-4.7-4.3-8.4-9-9 4.7-.6 8.4-4.3 9-9z" />
      </svg>
    ),
  },
  {
    name: 'GitHub Copilot',
    role: 'Pair Coding',
    accentColor: '#141517',
    icon: (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M5 10c0-3.5 3.1-6 7-6s7 2.5 7 6v4c0 2.8-2.2 5-5 5h-4c-2.8 0-5-2.2-5-5v-4z" />
        <path d="M9.5 11.5v2" />
        <path d="M14.5 11.5v2" />
      </svg>
    ),
  },
  {
    name: 'ChatGPT',
    role: 'Problem Solving',
    accentColor: '#10A37F',
    icon: (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="7.5" />
        <path d="M12 4.5v7.5l5.5 3.2" />
        <path d="M12 12L6.5 15.2" />
      </svg>
    ),
  },
  {
    name: 'Microsoft Copilot',
    role: 'Research & Docs',
    accentColor: '#0284C7',
    icon: (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="4" y="4" width="7" height="7" rx="1.5" />
        <rect x="13" y="4" width="7" height="7" rx="1.5" />
        <rect x="4" y="13" width="7" height="7" rx="1.5" />
        <rect x="13" y="13" width="7" height="7" rx="1.5" />
      </svg>
    ),
  },
  {
    name: 'Kimi',
    role: 'Deep Study',
    accentColor: '#4F46E5',
    icon: (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M7 4v16" />
        <path d="M17 4l-7.5 8L17 20" />
      </svg>
    ),
  },
];

export function JourneyToolsBox() {
  return (
    <div className="mt-6 rounded-xl border border-[#E5E5DF] bg-white p-6 sm:p-8">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-[#ECECE7]">
        <div>
          <p className="text-xs font-semibold tracking-wide text-[#2563EB] mb-1.5">
            Journey Companions · Tools Used Along the Way
          </p>
          <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#141517]">
            Tools that helped this developer improve fast.
          </h3>
        </div>
        <p className="max-w-xl text-sm leading-relaxed text-[#52565E]">
          Throughout his coding journey, Krishna practiced with these editors, cloud sandboxes, and AI assistants—using them to debug errors, understand object-oriented patterns, and steadily level up his logic.
        </p>
      </div>

      <div className="pt-6 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-x-6 gap-y-5">
        {JOURNEY_TOOLS.map((tool) => (
          <div key={tool.name} className="flex items-center gap-3 min-w-0">
            <span
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F8F8F5]"
              style={{ color: tool.accentColor }}
            >
              {tool.icon}
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[#141517] truncate">
                {tool.name}
              </p>
              <p className="text-xs text-[#6B707A] truncate">{tool.role}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
