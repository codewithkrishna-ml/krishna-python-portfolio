import { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, Bookmark, Check, Copy, Search, X } from 'lucide-react';
import {
  REAL_WORLD_PICKS,
  SOCIAL_LINKS,
  VAULT_PROJECTS,
  type ProjectCategory,
  type VaultProject,
} from '../data/portfolioData';

type VaultFilter = 'All' | 'Real-World' | 'Saved' | ProjectCategory;

const CATEGORIES: VaultFilter[] = [
  'All',
  'Real-World',
  'Finance',
  'Commerce',
  'Operations',
  'Learning',
  'Tools',
  'Saved',
];

const SAVED_STORAGE_KEY = 'krishna_vault_saved_ids';
const REAL_WORLD_IDS = new Set(REAL_WORLD_PICKS.map((p) => p.projectId));

interface ProjectVaultProps {
  selectedProject: VaultProject | null;
  onSelectProject: (project: VaultProject | null) => void;
  onAskAi: (prompt: string) => void;
}

export function ProjectVault({
  selectedProject,
  onSelectProject,
  onAskAi,
}: ProjectVaultProps) {
  const [activeCategory, setActiveCategory] = useState<VaultFilter>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortMode, setSortMode] = useState<'vault' | 'alpha'>('vault');
  const [copiedShortlist, setCopiedShortlist] = useState(false);
  const [savedIds, setSavedIds] = useState<number[]>(() => {
    try {
      const raw = window.localStorage.getItem(SAVED_STORAGE_KEY);
      if (!raw) return [1, 8, 25];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed)
        ? parsed.filter((id): id is number => typeof id === 'number')
        : [1, 8, 25];
    } catch {
      return [1, 8, 25];
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(savedIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [savedIds]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && selectedProject) {
        onSelectProject(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedProject, onSelectProject]);

  const toggleSaved = (projectId: number) => {
    setSavedIds((prev) =>
      prev.includes(projectId)
        ? prev.filter((id) => id !== projectId)
        : [...prev, projectId],
    );
  };

  const handleCopyShortlist = async () => {
    const items = VAULT_PROJECTS.filter((p) => savedIds.includes(p.id));
    if (items.length === 0) return;
    const summary = items
      .map(
        (p, idx) =>
          `${idx + 1}. ${p.title} (${p.category}) — ${SOCIAL_LINKS.github}/${p.repo}`,
      )
      .join('\n');
    try {
      await navigator.clipboard.writeText(
        `Krishna Raykwar (codewithkrishna-ml) — Shortlisted Projects:\n${summary}`,
      );
      setCopiedShortlist(true);
      window.setTimeout(() => setCopiedShortlist(false), 1800);
    } catch {
      setCopiedShortlist(false);
    }
  };

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {
      All: VAULT_PROJECTS.length,
      'Real-World': REAL_WORLD_IDS.size,
      Saved: savedIds.length,
    };
    for (const proj of VAULT_PROJECTS) {
      counts[proj.category] = (counts[proj.category] ?? 0) + 1;
    }
    return counts;
  }, [savedIds]);

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = VAULT_PROJECTS.filter((proj) => {
      const matchesCat =
        activeCategory === 'All'
          ? true
          : activeCategory === 'Real-World'
            ? REAL_WORLD_IDS.has(proj.id)
            : activeCategory === 'Saved'
              ? savedIds.includes(proj.id)
              : proj.category === activeCategory;
      if (!matchesCat) return false;
      if (!q) return true;
      const haystack = `${proj.title} ${proj.category} ${proj.description} ${proj.concepts.join(' ')}`.toLowerCase();
      return haystack.includes(q);
    });

    if (sortMode === 'alpha') {
      return [...list].sort((a, b) => a.title.localeCompare(b.title));
    }
    return list;
  }, [activeCategory, searchQuery, sortMode, savedIds]);

  return (
    <section id="projects" className="border-t border-[#E5E5DF] py-20 lg:py-24">
      <div className="mx-auto max-w-[1200px] px-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between mb-10">
          <div>
            <p className="text-xs font-medium tracking-wide text-[#2563EB] mb-2">
              Project Vault · 26 Repositories
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#141517] [text-wrap:balance]">
              Twenty-six systems built from scratch.
            </h2>
          </div>
          <p className="max-w-md text-[15px] leading-relaxed text-[#52565E]">
            Real-world simulations across finance, commerce, operations, learning, and utilities. Filter by domain or inspect any repository architecture.
          </p>
        </div>

        <div className="flex flex-col gap-4 mb-8">
          <div className="flex flex-col md:flex-row gap-3 md:items-center md:justify-between">
            <div className="relative flex-1 max-w-md">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#6B707A]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by project name, domain, or concept..."
                aria-label="Search projects"
                className="w-full rounded-lg border border-[#DCDCD5] bg-white pl-10 pr-4 py-2.5 text-sm text-[#141517] placeholder:text-[#7D828C] focus:border-[#2563EB] focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-3 self-start md:self-auto">
              <span className="font-mono text-xs tabular-nums text-[#52565E]">
                Showing {filteredProjects.length} of {VAULT_PROJECTS.length}
              </span>
              <div className="flex items-center gap-1 p-1 rounded-lg bg-[#EFEFE9]">
                <button
                  type="button"
                  onClick={() => setSortMode('vault')}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    sortMode === 'vault'
                      ? 'bg-white text-[#141517] shadow-sm'
                      : 'text-[#52565E] hover:text-[#141517]'
                  }`}
                >
                  Vault Order
                </button>
                <button
                  type="button"
                  onClick={() => setSortMode('alpha')}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    sortMode === 'alpha'
                      ? 'bg-white text-[#141517] shadow-sm'
                      : 'text-[#52565E] hover:text-[#141517]'
                  }`}
                >
                  A–Z
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-lg bg-[#EFEFE9] w-fit max-w-full">
              {CATEGORIES.map((category) => {
                const isActive = activeCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setActiveCategory(category)}
                    className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${
                      isActive
                        ? 'bg-white text-[#141517] shadow-sm'
                        : 'text-[#52565E] hover:text-[#141517]'
                    }`}
                  >
                    {category} ({categoryCounts[category] ?? 0})
                  </button>
                );
              })}
            </div>

            {savedIds.length > 0 && (
              <button
                type="button"
                onClick={handleCopyShortlist}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCDCD5] bg-white px-3.5 py-2 text-xs font-medium text-[#141517] hover:border-[#2563EB] hover:text-[#2563EB] transition-colors whitespace-nowrap"
              >
                {copiedShortlist ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                    Copied Shortlist ({savedIds.length})
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    Copy Shortlist ({savedIds.length})
                  </>
                )}
              </button>
            )}
          </div>
        </div>

        {filteredProjects.length === 0 ? (
          <div className="rounded-xl border border-[#E5E5DF] bg-white p-10 text-center">
            <p className="text-base font-medium text-[#141517] mb-2">
              No repositories match &ldquo;{searchQuery}&rdquo;
            </p>
            <p className="text-sm text-[#52565E] mb-4">
              Try clearing your search filter or switching back to all categories.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setActiveCategory('All');
              }}
              className="rounded-lg bg-[#141517] px-4 py-2 text-xs font-medium text-white hover:bg-[#2563EB] transition-colors"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredProjects.map((project) => {
              const isSaved = savedIds.includes(project.id);
              const isRealWorld = REAL_WORLD_IDS.has(project.id);
              return (
                <article
                  key={project.id}
                  className={`group flex flex-col justify-between rounded-xl border bg-white p-6 hover:border-[#C7C7BE] hover:shadow-sm transition-all duration-150 ${
                    isRealWorld ? 'border-[#C7D2FE]' : 'border-[#E5E5DF]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-[#6B707A] mb-3 font-mono tabular-nums">
                      <span className={isRealWorld ? 'text-[#2563EB] font-medium' : ''}>
                        {project.category}
                        {isRealWorld ? ' · Real-World Pick' : ''}
                      </span>
                      <div className="flex items-center gap-2">
                        <span>{String(project.id).padStart(2, '0')}</span>
                        <button
                          type="button"
                          onClick={() => toggleSaved(project.id)}
                          aria-label={isSaved ? `Remove ${project.title} from shortlist` : `Save ${project.title} to shortlist`}
                          aria-pressed={isSaved}
                          className={`rounded p-1 transition-colors ${
                            isSaved
                              ? 'text-[#2563EB]'
                              : 'text-[#9CA3AF] hover:text-[#141517]'
                          }`}
                        >
                          <Bookmark
                            className="h-3.5 w-3.5"
                            fill={isSaved ? 'currentColor' : 'none'}
                            aria-hidden="true"
                          />
                        </button>
                      </div>
                    </div>

                    <h3 className="font-display text-lg font-semibold leading-snug text-[#141517] mb-2">
                      {project.title}
                    </h3>

                    <p className="text-sm leading-relaxed text-[#52565E] mb-4">
                      {project.description}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-[#F0F0EA] space-y-3">
                    <p className="text-xs text-[#6B707A] truncate">
                      {project.concepts.join(' · ')}
                    </p>

                    <div className="flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => onSelectProject(project)}
                        className="text-xs font-semibold text-[#141517] hover:text-[#2563EB] transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] rounded-sm"
                      >
                        Inspect details
                      </button>

                      <a
                        href={`${SOCIAL_LINKS.github}/${project.repo}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#52565E] hover:text-[#2563EB] transition-colors whitespace-nowrap"
                      >
                        GitHub
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {selectedProject && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              onSelectProject(null);
            }
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
        >
          <div className="w-full max-w-lg rounded-xl border border-[#E5E5DF] bg-white p-6 sm:p-8 shadow-xl">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div className="text-xs font-mono tabular-nums text-[#2563EB]">
                {selectedProject.category} · Project {String(selectedProject.id).padStart(2, '0')}
              </div>
              <button
                type="button"
                onClick={() => onSelectProject(null)}
                aria-label="Close project details"
                className="inline-flex items-center justify-center rounded-lg border border-[#E5E5DF] p-2 text-[#52565E] hover:bg-[#F3F3EE] hover:text-[#141517] transition-colors min-h-[40px] min-w-[40px]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <h3
              id="project-modal-title"
              className="font-display text-2xl font-semibold text-[#141517] mb-3"
            >
              {selectedProject.title}
            </h3>

            <p className="text-[15px] leading-relaxed text-[#52565E] mb-5">
              {selectedProject.description}
            </p>

            <div className="rounded-lg border border-[#E5E5DF] bg-[#F8F8F5] p-4 mb-4">
              <p className="text-xs font-semibold text-[#141517] mb-1">
                System Architecture Note
              </p>
              <p className="text-sm leading-relaxed text-[#52565E]">
                {selectedProject.architectureNote}
              </p>
            </div>

            <div className="rounded-lg bg-[#111315] p-4 mb-5 overflow-x-auto">
              <p className="font-mono text-[11px] text-[#9CA3AF] mb-2">
                Python OOP Blueprint
              </p>
              <pre className="font-mono text-xs leading-relaxed text-[#E5E7EB]">
                <code>{`class ${selectedProject.title
                  .replace(/[^a-zA-Z0-9 ]/g, '')
                  .split(/\s+/)
                  .slice(0, 3)
                  .join('')}:
    def __init__(self):
        self.state = {}
        self.validated = True

    def execute_workflow(self, payload: dict) -> bool:
        """Applies ${selectedProject.concepts[0] ?? 'core validation'}"""
        return bool(payload)`}</code>
              </pre>
            </div>

            <div className="mb-6">
              <p className="text-xs font-semibold text-[#6B707A] mb-1">
                Core Concepts Practiced
              </p>
              <p className="text-sm text-[#141517]">
                {selectedProject.concepts.join(' · ')}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#ECECE7]">
              <span className="font-mono text-xs text-[#6B707A] truncate max-w-[180px]">
                codewithkrishna-ml/{selectedProject.repo}
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const proj = selectedProject;
                    onSelectProject(null);
                    onAskAi(
                      `Explain the architecture and Python concepts behind Krishna's "${proj.title}" (${proj.category}) project, and how a beginner can build something similar.`,
                    );
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCDCD5] bg-white px-3.5 py-2 text-xs font-medium text-[#141517] hover:border-[#2563EB] hover:text-[#2563EB] transition-colors whitespace-nowrap"
                >
                  Ask AI about this
                </button>
                <a
                  href={`${SOCIAL_LINKS.github}/${selectedProject.repo}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#141517] px-4 py-2 text-xs font-medium text-white hover:bg-[#2563EB] transition-colors whitespace-nowrap"
                >
                  View Repository
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
