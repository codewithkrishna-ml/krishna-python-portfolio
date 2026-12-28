import { ArrowUpRight, Play } from 'lucide-react';
import {
  REAL_WORLD_PICKS,
  SOCIAL_LINKS,
  VAULT_PROJECTS,
  type VaultProject,
} from '../data/portfolioData';

interface RealWorldSpotlightProps {
  onInspectProject: (project: VaultProject) => void;
  onAskAi: (prompt: string) => void;
}

export function RealWorldSpotlight({
  onInspectProject,
  onAskAi,
}: RealWorldSpotlightProps) {
  const featured = REAL_WORLD_PICKS.map((pick) => {
    const project = VAULT_PROJECTS.find((p) => p.id === pick.projectId);
    return project ? { ...pick, project } : null;
  }).filter((item): item is NonNullable<typeof item> => item !== null);

  const lead = featured[0];
  const secondary = featured.slice(1);

  return (
    <section id="spotlight" className="border-t border-[#E5E5DF] py-20 lg:py-24 bg-white">
      <div className="mx-auto max-w-[1200px] px-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between mb-12">
          <div>
            <p className="text-xs font-medium tracking-wide text-[#2563EB] mb-2">
              Real-World Spotlight · Curated Systems
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#141517] [text-wrap:balance]">
              Built for practical, everyday problems.
            </h2>
          </div>
          <p className="max-w-md text-[15px] leading-relaxed text-[#52565E]">
            Out of 26 repositories, these five stand out for modeling real-world constraints—banking safety, EV infrastructure, hospital scheduling, supply-chain stock, and credential security.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {lead && (
            <article className="lg:col-span-6 flex flex-col justify-between rounded-xl border border-[#141517] bg-[#141517] p-7 sm:p-8 text-white">
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2 font-mono text-xs text-white/70 tabular-nums">
                  <span>01. Featured System · {lead.project.category}</span>
                  <span>Project {String(lead.project.id).padStart(2, '0')}</span>
                </div>

                <h3 className="font-display text-2xl sm:text-3xl font-semibold leading-tight text-white">
                  {lead.project.title}
                </h3>

                <p className="text-[15px] leading-relaxed text-white/80">
                  {lead.whyItMatters}
                </p>

                <div className="border-t border-white/15 pt-4">
                  <p className="text-xs font-semibold text-white/60 mb-1">
                    Engineering Focus
                  </p>
                  <p className="text-sm leading-relaxed text-white/90">
                    {lead.project.architectureNote}
                  </p>
                </div>
              </div>

              <div className="mt-8 pt-5 border-t border-white/15 flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-white/70">
                  {lead.project.concepts.join(' · ')}
                </p>
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => onInspectProject(lead.project)}
                    className="rounded-lg bg-white px-4 py-2 text-xs font-semibold text-[#141517] hover:bg-[#93C5FD] transition-colors whitespace-nowrap"
                  >
                    Inspect Architecture
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onAskAi(
                        `Why is "${lead.project.title}" important in real-world software engineering, and how does Krishna's OOP design prevent bugs?`,
                      )
                    }
                    className="rounded-lg border border-white/25 px-3.5 py-2 text-xs font-medium text-white hover:border-white transition-colors whitespace-nowrap"
                  >
                    Ask AI
                  </button>
                </div>
              </div>
            </article>
          )}

          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-5">
            {secondary.map((item, idx) => (
              <article
                key={item.project.id}
                className="flex flex-col justify-between rounded-xl border border-[#E5E5DF] bg-[#F8F8F5] p-6 hover:border-[#C7C7BE] hover:bg-white transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 font-mono text-xs text-[#6B707A] tabular-nums mb-2.5">
                    <span>
                      0{idx + 2}. {item.project.category}
                    </span>
                    <span>Project {String(item.project.id).padStart(2, '0')}</span>
                  </div>

                  <h3 className="font-display text-lg font-semibold text-[#141517] leading-snug mb-2">
                    {item.project.title}
                  </h3>

                  <p className="text-sm leading-relaxed text-[#52565E] mb-4">
                    {item.whyItMatters}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#E5E5DF] flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onInspectProject(item.project)}
                    className="text-xs font-semibold text-[#141517] hover:text-[#2563EB] transition-colors whitespace-nowrap"
                  >
                    Inspect details
                  </button>
                  <a
                    href={`${SOCIAL_LINKS.github}/${item.project.repo}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#52565E] hover:text-[#2563EB] transition-colors whitespace-nowrap"
                  >
                    Repo
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#E5E5DF] bg-[#F8F8F5] px-6 py-4">
          <p className="text-sm text-[#52565E]">
            Want to test these real-world workflows instead of only reading descriptions?
          </p>
          <a
            href="#simulators"
            className="inline-flex items-center gap-2 rounded-lg bg-[#141517] px-4 py-2 text-xs font-medium text-white hover:bg-[#2563EB] transition-colors whitespace-nowrap"
          >
            <Play className="h-3.5 w-3.5" aria-hidden="true" />
            Launch Live Simulators
          </a>
        </div>
      </div>
    </section>
  );
}
