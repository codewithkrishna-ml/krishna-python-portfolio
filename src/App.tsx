import { useCallback, useEffect, useState } from 'react';
import {
  ArrowDownRight,
  ArrowUp,
  MessageSquare,
  User,
} from 'lucide-react';
import { AiAssistantDrawer, AiAssistantSection } from './components/AiAssistant';
import { JourneyToolsBox } from './components/DeveloperToolsSection';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ForgeSection } from './components/ForgeSection';
import { HiringInboxSection } from './components/HiringInboxSection';
import { LiveSystemSimulators } from './components/LiveSystemSimulators';
import { Navbar } from './components/Navbar';
import { OfflineIndicator } from './components/PWAControls';
import { ProjectVault } from './components/ProjectVault';
import { PythonLab } from './components/PythonLab';
import { RealWorldSpotlight } from './components/RealWorldSpotlight';
import {
  CRAFT_PRINCIPLES,
  ENGINEERING_STEPS,
  PORTFOLIO_IMAGES,
  type VaultProject,
} from './data/portfolioData';
import { useAiChat } from './hooks/useAiChat';

const LEARNING_MILESTONES = [
  {
    phase: 'Stage 01',
    title: 'Core Logic & CLI Utilities',
    detail:
      'Started with functions, loops, conditionals, and validation guards in projects like Python Calculator and ATM Simulator.',
  },
  {
    phase: 'Stage 02',
    title: 'Object-Oriented Modeling',
    detail:
      'Mastered classes, encapsulation, and inheritance across banking, chess logic, hospital records, and EV parking systems.',
  },
  {
    phase: 'Stage 03',
    title: 'Data Workflows & Persistence',
    detail:
      'Combined Pandas, JSON, and CSV file storage to persist study logs, budgets, credentials, and portfolio analytics.',
  },
] as const;

export default function App() {
  const [selectedProject, setSelectedProject] = useState<VaultProject | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [portraitError, setPortraitError] = useState(false);
  const [workspaceError, setWorkspaceError] = useState(false);
  const [scrollRatio, setScrollRatio] = useState(0);
  const [ownerToolsVisible, setOwnerToolsVisible] = useState(() => {
    if (typeof window === 'undefined') return false;
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    const hasParam =
      window.location.search.includes('inbox=1') || window.location.hash === '#inbox';
    let remembered = false;
    try {
      remembered = window.localStorage.getItem('krishna_owner_device') === '1';
    } catch {
      remembered = false;
    }
    return isStandalone || hasParam || remembered;
  });
  const [requestedContactTab, setRequestedContactTab] = useState<'send' | 'inbox' | null>(() => {
    if (typeof window !== 'undefined' && (window.location.search.includes('inbox=1') || window.location.hash === '#inbox')) {
      return 'inbox';
    }
    return null;
  });

  const handleEnableOwnerTools = useCallback(() => {
    setOwnerToolsVisible(true);
    try {
      window.localStorage.setItem('krishna_owner_device', '1');
    } catch {
      // Ignore storage errors
    }
  }, []);

  const handleHideOwnerTools = useCallback(() => {
    setOwnerToolsVisible(false);
    try {
      window.localStorage.removeItem('krishna_owner_device');
    } catch {
      // Ignore storage errors
    }
  }, []);

  const handleTabHandled = useCallback(() => {
    setRequestedContactTab(null);
  }, []);

  const chat = useAiChat();

  useEffect(() => {
    const updateProgress = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      setScrollRatio(scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0);
    };
    window.addEventListener('scroll', updateProgress, { passive: true });
    updateProgress();
    return () => window.removeEventListener('scroll', updateProgress);
  }, []);

  const handleAskAi = (prompt: string) => {
    setDrawerOpen(true);
    void chat.sendMessage(prompt);
  };

  return (
    <div id="top" className="min-h-screen bg-[#F8F8F5] text-[#141517]">
      <div
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 z-50 h-[2px] origin-left bg-[#2563EB] pointer-events-none"
        style={{ transform: `scaleX(${scrollRatio})` }}
      />
      <Navbar />

      <main>
        {/* Hero Split */}
        <section className="mx-auto max-w-[1200px] px-6 pt-12 pb-16 lg:pt-16 lg:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-between gap-8">
              <div className="space-y-6">
                <p className="text-xs font-medium tracking-wide text-[#52565E]">
                  PERSONAL PORTFOLIO · PYTHON DEVELOPER
                </p>

                <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-bold tracking-tight leading-[1.06] text-[#141517] [text-wrap:balance]">
                  Krishna Raykwar.
                </h1>

                <blockquote
                  aria-label="Personal motto"
                  className="font-serif italic text-xl sm:text-2xl text-[#2563EB] leading-snug max-w-xl"
                >
                  &ldquo;Age is just a number; code is what defines your logic.&rdquo;
                </blockquote>

                <p className="text-base sm:text-[17px] leading-relaxed text-[#52565E] max-w-[60ch]">
                  16-year-old Python &amp; systems builder known on GitHub as{' '}
                  <span className="font-mono text-[14px] text-[#141517] bg-[#EFEFE9] px-1.5 py-0.5 rounded">
                    codewithkrishna-ml
                  </span>
                  . I design object-oriented applications, explore data workflows, and prove what consistent daily engineering can ship at 16.
                </p>
              </div>

              <div className="space-y-6">
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setDrawerOpen(true)}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-5 py-3 text-sm font-medium text-white hover:bg-[#1D4ED8] transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2"
                  >
                    <MessageSquare className="h-4 w-4" aria-hidden="true" />
                    Chat with AI Assistant
                  </button>
                  <a
                    href="#projects"
                    className="inline-flex items-center gap-2 rounded-lg bg-[#141517] px-5 py-3 text-sm font-medium text-white hover:bg-[#2C2F36] transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2"
                  >
                    Explore Project Vault
                    <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                  <a
                    href="#forge"
                    className="inline-flex items-center gap-2 rounded-lg border border-[#DCDCD5] bg-white px-4 py-3 text-sm font-medium text-[#141517] hover:border-[#141517] transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
                  >
                    Enter the Forge
                  </a>
                </div>

                <p className="text-xs font-medium text-[#6B707A]">
                  Age 16 · Python Developer · Object-Oriented Design · Data &amp; File Systems
                </p>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative h-full min-h-[380px] lg:min-h-[460px] rounded-2xl overflow-hidden border border-[#E5E5DF] bg-[#EAEAE3]">
                {!portraitError ? (
                  <img
                    src={PORTFOLIO_IMAGES.portrait}
                    alt="Editorial portrait of 16-year-old software developer Krishna Raykwar working at a studio desk"
                    referrerPolicy="no-referrer"
                    onError={() => setPortraitError(true)}
                    className="h-full w-full object-cover object-top"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-[#EAEAE3] to-[#DCDCD3] p-8 text-[#52565E]">
                    <User className="h-10 w-10 text-[#141517]" aria-hidden="true" />
                    <span className="font-display text-base font-semibold text-[#141517]">
                      Krishna Raykwar
                    </span>
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                <div className="absolute bottom-5 left-5 right-5 text-white">
                  <p className="font-display text-lg font-semibold leading-tight">
                    Krishna Raykwar
                  </p>
                  <p className="text-xs text-white/85 mt-0.5">
                    16 y/o Python Developer · codewithkrishna-ml
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Full-width 4-column metric strip below Hero split */}
          <div className="mt-12 grid grid-cols-2 lg:grid-cols-4 gap-4 border-t border-b border-[#E5E5DF] py-7">
            <div className="pr-4">
              <p className="font-display text-3xl font-bold tabular-nums text-[#141517]">
                16
              </p>
              <p className="mt-1 text-xs text-[#52565E]">
                Years old, shipping code daily
              </p>
            </div>
            <div className="pr-4">
              <p className="font-display text-3xl font-bold tabular-nums text-[#141517]">
                26
              </p>
              <p className="mt-1 text-xs text-[#52565E]">
                Open-source projects in vault
              </p>
            </div>
            <div className="pr-4">
              <p className="font-display text-3xl font-bold tabular-nums text-[#141517]">
                100
              </p>
              <p className="mt-1 text-xs text-[#52565E]">
                Days of Code completed
              </p>
            </div>
            <div>
              <p className="font-display text-3xl font-bold text-[#141517]">
                Python
              </p>
              <p className="mt-1 text-xs text-[#52565E]">
                Core engineering language
              </p>
            </div>
          </div>
        </section>

        {/* Section 01: Ask Anything AI right near the top */}
        <AiAssistantSection chat={chat} />

        {/* Section 02: Curated Real-World Spotlight */}
        <RealWorldSpotlight
          onInspectProject={setSelectedProject}
          onAskAi={handleAskAi}
        />

        {/* Section 03: Live Real-World System Simulators */}
        <LiveSystemSimulators />

        {/* Section 04: Engineering Approach & 16-Year-Old Builder Journey */}
        <section id="about" className="border-t border-[#E5E5DF] py-20 lg:py-24">
          <div className="mx-auto max-w-[1200px] px-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end mb-12">
              <div className="lg:col-span-7">
                <p className="text-xs font-medium tracking-wide text-[#2563EB] mb-2">
                  The Person Behind the Code
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#141517] [text-wrap:balance]">
                  Starting young, engineering with discipline.
                </h2>
              </div>
              <p className="lg:col-span-5 text-[15px] leading-relaxed text-[#52565E]">
                At 16, I believe the fastest way to master computer science is by building real systems end-to-end—modeling domains, catching invalid states, and iterating in public.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
              {ENGINEERING_STEPS.map((step) => (
                <article
                  key={step.num}
                  className="rounded-xl border border-[#E5E5DF] bg-white p-6 sm:p-7"
                >
                  <p className="font-mono text-xs tabular-nums text-[#2563EB] mb-3">
                    {step.num}. Approach
                  </p>
                  <h3 className="font-display text-xl font-semibold text-[#141517] mb-2.5">
                    {step.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-[#52565E]">
                    {step.body}
                  </p>
                </article>
              ))}
            </div>

            <div className="rounded-xl border border-[#E5E5DF] bg-white p-6 sm:p-8">
              <p className="text-xs font-semibold tracking-wide text-[#6B707A] mb-5">
                Builder Progression · From First Script to 26 Systems
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {LEARNING_MILESTONES.map((item) => (
                  <div key={item.phase} className="border-t border-[#ECECE7] pt-4">
                    <span className="font-mono text-xs tabular-nums text-[#2563EB]">
                      {item.phase}
                    </span>
                    <h3 className="font-display text-base font-semibold text-[#141517] mt-1 mb-1.5">
                      {item.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-[#52565E]">
                      {item.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <JourneyToolsBox />
          </div>
        </section>

        {/* Section 05: Interactive Forge */}
        <ForgeSection onInspectProject={setSelectedProject} />

        {/* Section 06: 26-Project Vault */}
        <ProjectVault
          selectedProject={selectedProject}
          onSelectProject={setSelectedProject}
          onAskAi={handleAskAi}
        />

        {/* Section 07: Interactive Python Lab */}
        <PythonLab onAskAi={handleAskAi} />

        {/* Section 08: Craft Principles + Editorial Workspace Frame */}
        <section className="border-t border-[#E5E5DF] py-20 lg:py-24">
          <div className="mx-auto max-w-[1200px] px-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
              <div className="lg:col-span-5 overflow-hidden rounded-xl border border-[#E5E5DF] bg-[#EAEAE3] min-h-[280px]">
                {!workspaceError ? (
                  <img
                    src={PORTFOLIO_IMAGES.workspace}
                    alt="Minimalist developer workspace showing code monitor and notebook"
                    referrerPolicy="no-referrer"
                    onError={() => setWorkspaceError(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center p-6 text-sm font-medium text-[#52565E]">
                    Engineering Craft &amp; Standards
                  </div>
                )}
              </div>

              <div className="lg:col-span-7 flex flex-col justify-between gap-8">
                <div>
                  <p className="text-xs font-medium tracking-wide text-[#2563EB] mb-2">
                    Engineering Craft
                  </p>
                  <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#141517] [text-wrap:balance] mb-3">
                    Principles behind every repository.
                  </h2>
                  <p className="text-[15px] leading-relaxed text-[#52565E] max-w-xl">
                    Good code is not only about making a script run once. It is about making the next change safer and the behavior predictable.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                  {CRAFT_PRINCIPLES.map((item) => (
                    <article
                      key={item.num}
                      className="border-t border-[#DCDCD5] pt-4"
                    >
                      <span className="font-mono text-xs tabular-nums text-[#6B707A]">
                        {item.num}.
                      </span>
                      <h3 className="font-display text-base font-semibold text-[#141517] mt-1 mb-1.5">
                        {item.title}
                      </h3>
                      <p className="text-sm leading-relaxed text-[#52565E]">
                        {item.body}
                      </p>
                    </article>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 09: Hiring Form, Live Owner Inbox & Laptop Notifications */}
        <ErrorBoundary>
          <HiringInboxSection
            onAskAi={handleAskAi}
            ownerToolsVisible={ownerToolsVisible}
            onEnableOwnerTools={handleEnableOwnerTools}
            onHideOwnerTools={handleHideOwnerTools}
            requestedTab={requestedContactTab}
            onTabHandled={handleTabHandled}
          />
        </ErrorBoundary>
      </main>

      <footer className="border-t border-[#E5E5DF] bg-[#F8F8F5] py-8">
        <div className="mx-auto max-w-[1200px] px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#6B707A]">
          <div className="flex flex-wrap items-center gap-4">
            <span>&copy; {new Date().getFullYear()} Krishna Raykwar · codewithkrishna-ml</span>
            <button
              type="button"
              onClick={() => {
                handleEnableOwnerTools();
                setRequestedContactTab('inbox');
                document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="text-[#6B707A] hover:text-[#2563EB] transition-colors"
            >
              Owner Inbox
            </button>
          </div>
          <a
            href="#top"
            className="inline-flex items-center gap-1 font-medium text-[#141517] hover:text-[#2563EB] transition-colors"
          >
            Back to top
            <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </footer>

      {/* Always-accessible Quick-Ask Floating Button */}
      <button
        type="button"
        onClick={() => setDrawerOpen(true)}
        aria-label="Open Ask Anything AI chat drawer"
        className="fixed bottom-5 right-5 z-40 inline-flex h-11 items-center gap-2 rounded-lg bg-[#141517] px-4 text-xs font-semibold text-white shadow-lg hover:bg-[#2563EB] transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2"
      >
        <MessageSquare className="h-4 w-4" aria-hidden="true" />
        Ask AI
      </button>

      <AiAssistantDrawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        chat={chat}
      />
      <OfflineIndicator />
    </div>
  );
}
