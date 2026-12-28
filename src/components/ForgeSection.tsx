import { useState } from 'react';
import { ArrowUpRight, Code2 } from 'lucide-react';
import {
  FORGE_PILLARS,
  PORTFOLIO_IMAGES,
  VAULT_PROJECTS,
  type ForgePillarId,
  type VaultProject,
} from '../data/portfolioData';

interface ForgeSectionProps {
  onInspectProject: (project: VaultProject) => void;
}

export function ForgeSection({ onInspectProject }: ForgeSectionProps) {
  const [activeId, setActiveId] = useState<ForgePillarId>('core');
  const [imgError, setImgError] = useState(false);

  const activePillar = FORGE_PILLARS.find((p) => p.id === activeId) ?? FORGE_PILLARS[0];
  const linkedProjects = VAULT_PROJECTS.filter((proj) =>
    activePillar.relatedProjectIds.includes(proj.id),
  );

  return (
    <section id="forge" className="border-t border-[#E5E5DF] py-20 lg:py-24">
      <div className="mx-auto max-w-[1200px] px-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between mb-12">
          <div>
            <p className="text-xs font-medium tracking-wide text-[#2563EB] mb-2">
              The Forge · Toolbelt & Architecture
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#141517] [text-wrap:balance]">
              Where concepts turn into working systems.
            </h2>
          </div>
          <p className="max-w-md text-[15px] leading-relaxed text-[#52565E]">
            Select any engineering pillar below to inspect the patterns, invariants, and vault repositories built with it.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-5 flex flex-col gap-3">
            {FORGE_PILLARS.map((pillar) => {
              const isActive = pillar.id === activeId;
              return (
                <button
                  key={pillar.id}
                  type="button"
                  onClick={() => setActiveId(pillar.id)}
                  className={`text-left rounded-xl border p-5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${
                    isActive
                      ? 'border-[#141517] bg-white shadow-sm'
                      : 'border-[#E5E5DF] bg-[#F3F3EE] hover:bg-white hover:border-[#CFCFC8]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-4 mb-1.5">
                    <span className="font-mono text-xs tabular-nums text-[#2563EB]">
                      {pillar.index}. Pillar
                    </span>
                    <span className="font-mono text-xs tabular-nums text-[#52565E]">
                      {pillar.relatedProjectIds.length} projects
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-semibold text-[#141517]">
                    {pillar.title}
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-[#52565E]">
                    {pillar.summary}
                  </p>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-7 flex flex-col justify-between rounded-xl border border-[#E5E5DF] bg-white overflow-hidden">
            <div className="relative h-52 sm:h-60 w-full bg-[#EAEAE3] overflow-hidden">
              {!imgError ? (
                <img
                  src={PORTFOLIO_IMAGES.forge}
                  alt="Software engineering workstation showing Python code and object-oriented notebook diagrams"
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#EAEAE3] to-[#DFDFD6] p-6 text-[#52565E]">
                  <Code2 className="h-8 w-8 text-[#141517]" aria-hidden="true" />
                  <span className="font-display text-sm font-medium">The Forge — Engineering Workbench</span>
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
              <div className="absolute bottom-4 left-6 right-6 flex flex-wrap items-end justify-between gap-2 text-white">
                <div>
                  <p className="text-xs text-white/80">Active Forge Pillar</p>
                  <p className="font-display text-xl font-semibold">
                    {activePillar.index}. {activePillar.title}
                  </p>
                </div>
                <span className="font-mono text-xs text-white/90 tabular-nums">
                  {activePillar.tools.join(' · ')}
                </span>
              </div>
            </div>

            <div className="p-6 sm:p-7 flex flex-col gap-6 flex-1 justify-between">
              <div className="space-y-4">
                <div>
                  <h4 className="text-xs font-semibold tracking-wide text-[#6B707A] mb-1.5">
                    Design Rule in Practice
                  </h4>
                  <p className="text-[15px] leading-relaxed text-[#141517]">
                    {activePillar.practiceRule}
                  </p>
                </div>

                <div className="rounded-lg bg-[#111315] px-4 py-3 overflow-x-auto">
                  <code className="font-mono text-xs sm:text-[13px] text-[#E5E7EB] whitespace-nowrap">
                    {activePillar.sampleSignature}
                  </code>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-semibold tracking-wide text-[#6B707A] mb-3">
                  Vault Repositories Using This Pillar
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {linkedProjects.slice(0, 6).map((proj) => (
                    <button
                      key={proj.id}
                      type="button"
                      onClick={() => onInspectProject(proj)}
                      className="group flex items-center justify-between gap-3 rounded-lg border border-[#E5E5DF] bg-[#F8F8F5] px-3.5 py-2.5 text-left hover:border-[#2563EB] hover:bg-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
                    >
                      <span className="truncate text-sm font-medium text-[#141517] group-hover:text-[#2563EB]">
                        {proj.title}
                      </span>
                      <ArrowUpRight
                        className="h-3.5 w-3.5 shrink-0 text-[#6B707A] group-hover:text-[#2563EB]"
                        aria-hidden="true"
                      />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
