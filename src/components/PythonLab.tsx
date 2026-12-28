import { useMemo, useState } from 'react';
import { Check, Copy, Play, RotateCcw } from 'lucide-react';

type ThinkingStage = 'model' | 'logic' | 'data' | 'test';
type LabModule = 'oop' | 'pandas' | 'json';

const THINKING_STAGES: { id: ThinkingStage; label: string; copy: string }[] = [
  {
    id: 'model',
    label: 'Model it',
    copy: 'Represent the problem using clear Python classes and the exact state each object needs to protect.',
  },
  {
    id: 'logic',
    label: 'Design logic',
    copy: 'Write operations in a predictable sequence so every method handles one focused responsibility.',
  },
  {
    id: 'data',
    label: 'Handle data',
    copy: 'Choose structured types, validate incoming values early, and persist records consistently.',
  },
  {
    id: 'test',
    label: 'Check edges',
    copy: 'Test negative inputs, empty records, and boundary values before trusting any output.',
  },
];

interface StudentScore {
  name: string;
  score: number;
}

const INITIAL_SCORES: StudentScore[] = [
  { name: 'Asha', score: 82 },
  { name: 'Ravi', score: 74 },
  { name: 'Mira', score: 91 },
];

interface PythonLabProps {
  onAskAi: (prompt: string) => void;
}

export function PythonLab({ onAskAi }: PythonLabProps) {
  const [stage, setStage] = useState<ThinkingStage>('model');
  const [activeModule, setActiveModule] = useState<LabModule>('oop');
  const [copied, setCopied] = useState(false);

  // Interactive OOP Wallet state
  const [walletBalance, setWalletBalance] = useState(250);
  const [walletAmount, setWalletAmount] = useState('150');
  const [walletLog, setWalletLog] = useState('True · Wallet("Krishna") initialized with ₹250');

  // Interactive Pandas Score state
  const [scores, setScores] = useState<StudentScore[]>(INITIAL_SCORES);
  const [newStudentName, setNewStudentName] = useState('Kabir');
  const [newStudentScore, setNewStudentScore] = useState('88');

  // Interactive JSON Profile state
  const [jsonFocus, setJsonFocus] = useState('Python & OOP Systems');
  const [jsonIncludeVault, setJsonIncludeVault] = useState(true);

  const activeStage = THINKING_STAGES.find((s) => s.id === stage) ?? THINKING_STAGES[0];

  const pandasStats = useMemo(() => {
    const total = scores.reduce((acc, row) => acc + row.score, 0);
    const average = scores.length > 0 ? (total / scores.length).toFixed(1) : '0.0';
    const top = scores.reduce(
      (best, cur) => (cur.score > best.score ? cur : best),
      scores[0] ?? { name: '—', score: 0 },
    );
    return { average, top, count: scores.length };
  }, [scores]);

  const displayedCode = useMemo(() => {
    if (activeModule === 'oop') {
      return `class Wallet:
    def __init__(self, owner: str, balance: int = 0):
        self.owner = owner
        self._balance = balance

    def add_money(self, amount: int) -> bool:
        if amount <= 0:
            return False
        self._balance += amount
        return True

    def withdraw(self, amount: int) -> bool:
        if amount <= 0 or amount > self._balance:
            return False
        self._balance -= amount
        return True

wallet = Wallet("Krishna", balance=${walletBalance})`;
    }

    if (activeModule === 'pandas') {
      const rows = scores
        .map((s) => `    {"name": "${s.name}", "score": ${s.score}},`)
        .join('\n');
      return `import pandas as pd

records = [
${rows}
]

df = pd.DataFrame(records)
average = df["score"].mean()
top_student = df.loc[df["score"].idxmax(), "name"]
print(f"avg={average:.1f}, top={top_student}")`;
    }

    const payload = jsonIncludeVault
      ? `{\n  "name": "Krishna Raykwar",\n  "handle": "codewithkrishna-ml",\n  "focus": "${jsonFocus}",\n  "projects_in_vault": 26,\n  "days_of_code": 100\n}`
      : `{\n  "name": "Krishna Raykwar",\n  "handle": "codewithkrishna-ml",\n  "focus": "${jsonFocus}"\n}`;

    return `import json

profile = ${payload}

with open("profile.json", "w", encoding="utf-8") as file:
    json.dump(profile, file, indent=2)`;
  }, [activeModule, walletBalance, scores, jsonFocus, jsonIncludeVault]);

  const handleWalletDeposit = () => {
    const amount = Number(walletAmount);
    if (!Number.isFinite(amount) || amount <= 0) {
      setWalletLog(`False · Rejected deposit (${walletAmount || 'empty'}): amount must be > 0`);
      return;
    }
    const next = walletBalance + Math.round(amount);
    setWalletBalance(next);
    setWalletLog(`True · Deposited ₹${Math.round(amount)} → balance is now ₹${next}`);
  };

  const handleWalletWithdraw = () => {
    const amount = Number(walletAmount);
    if (!Number.isFinite(amount) || amount <= 0) {
      setWalletLog(`False · Rejected withdrawal (${walletAmount || 'empty'}): amount must be > 0`);
      return;
    }
    if (amount > walletBalance) {
      setWalletLog(`False · Insufficient funds (requested ₹${Math.round(amount)}, available ₹${walletBalance})`);
      return;
    }
    const next = walletBalance - Math.round(amount);
    setWalletBalance(next);
    setWalletLog(`True · Withdrew ₹${Math.round(amount)} → balance is now ₹${next}`);
  };

  const handleAddScore = () => {
    const trimmed = newStudentName.trim();
    const numeric = Number(newStudentScore);
    if (!trimmed || !Number.isFinite(numeric) || numeric < 0 || numeric > 100) {
      return;
    }
    setScores((prev) => [...prev, { name: trimmed, score: Math.round(numeric) }]);
    setNewStudentName('');
    setNewStudentScore('');
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(displayedCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section id="python" className="border-t border-[#E5E5DF] py-20 lg:py-24">
      <div className="mx-auto max-w-[1200px] px-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between mb-12">
          <div>
            <p className="text-xs font-medium tracking-wide text-[#2563EB] mb-2">
              Python Lab · Interactive Workbench
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#141517] [text-wrap:balance]">
              Test the logic behind the code.
            </h2>
          </div>
          <p className="max-w-md text-[15px] leading-relaxed text-[#52565E]">
            Explore how Krishna structures classes, validates edge cases, and processes structured data. Modify inputs live to observe state behavior.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-5 flex flex-col justify-between rounded-xl border border-[#E5E5DF] bg-white p-6 sm:p-7">
            <div>
              <p className="text-xs font-semibold tracking-wide text-[#6B707A] mb-2">
                Thinking Process
              </p>
              <h3 className="font-display text-2xl font-semibold text-[#141517] mb-3">
                From problem statement to working module
              </h3>
              <p className="text-[15px] leading-relaxed text-[#52565E] mb-6">
                Select a stage to inspect how each project in the vault moves from rough requirements to tested Python code.
              </p>

              <div className="grid grid-cols-2 gap-2 p-1 rounded-lg bg-[#F3F3EE] mb-5">
                {THINKING_STAGES.map((item) => {
                  const isActive = item.id === stage;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setStage(item.id)}
                      className={`rounded-md px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${
                        isActive
                          ? 'bg-white text-[#141517] shadow-sm'
                          : 'text-[#52565E] hover:text-[#141517]'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>

              <div className="rounded-lg border border-[#E5E5DF] bg-[#F8F8F5] p-4">
                <p className="text-xs font-semibold text-[#141517] mb-1">
                  Stage Focus: {activeStage.label}
                </p>
                <p className="text-sm leading-relaxed text-[#52565E]">
                  {activeStage.copy}
                </p>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-[#ECECE7]">
              <p className="text-xs font-semibold tracking-wide text-[#6B707A] mb-3">
                Interactive Controls for Current Snippet
              </p>

              {activeModule === 'oop' && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <label htmlFor="wallet-amount" className="sr-only">
                      Transaction amount
                    </label>
                    <input
                      id="wallet-amount"
                      type="number"
                      value={walletAmount}
                      onChange={(e) => setWalletAmount(e.target.value)}
                      placeholder="Amount"
                      className="w-full rounded-lg border border-[#DCDCD5] bg-white px-3 py-2 font-mono text-sm tabular-nums text-[#141517] focus:border-[#2563EB] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleWalletDeposit}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#141517] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#2563EB] transition-colors whitespace-nowrap shrink-0"
                    >
                      <Play className="h-3.5 w-3.5" aria-hidden="true" />
                      Deposit
                    </button>
                    <button
                      type="button"
                      onClick={handleWalletWithdraw}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCDCD5] bg-white px-3.5 py-2 text-xs font-medium text-[#141517] hover:bg-[#F3F3EE] transition-colors whitespace-nowrap shrink-0"
                    >
                      Withdraw
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setWalletBalance(250);
                      setWalletAmount('150');
                      setWalletLog('True · Reset Wallet("Krishna") to ₹250');
                    }}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#52565E] hover:text-[#141517]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    Reset wallet state
                  </button>
                </div>
              )}

              {activeModule === 'pandas' && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={newStudentName}
                      onChange={(e) => setNewStudentName(e.target.value)}
                      placeholder="Student"
                      aria-label="Student name"
                      className="w-full rounded-lg border border-[#DCDCD5] bg-white px-3 py-2 text-sm text-[#141517] focus:border-[#2563EB] focus:outline-none"
                    />
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={newStudentScore}
                      onChange={(e) => setNewStudentScore(e.target.value)}
                      placeholder="Score"
                      aria-label="Student score"
                      className="w-24 rounded-lg border border-[#DCDCD5] bg-white px-3 py-2 font-mono text-sm tabular-nums text-[#141517] focus:border-[#2563EB] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleAddScore}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#141517] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#2563EB] transition-colors whitespace-nowrap shrink-0"
                    >
                      Add Row
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => setScores(INITIAL_SCORES)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#52565E] hover:text-[#141517]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    Reset dataset ({scores.length} rows)
                  </button>
                </div>
              )}

              {activeModule === 'json' && (
                <div className="space-y-3">
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={jsonFocus}
                      onChange={(e) => setJsonFocus(e.target.value)}
                      aria-label="Developer focus field"
                      className="w-full rounded-lg border border-[#DCDCD5] bg-white px-3 py-2 text-sm text-[#141517] focus:border-[#2563EB] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setJsonIncludeVault((v) => !v)}
                      className="rounded-lg border border-[#DCDCD5] bg-[#F8F8F5] px-3.5 py-2 text-xs font-medium text-[#141517] hover:bg-white transition-colors whitespace-nowrap shrink-0"
                    >
                      {jsonIncludeVault ? 'Hide Metrics' : 'Include Metrics'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-7 flex flex-col justify-between rounded-xl bg-[#111315] text-[#F3F4F6] overflow-hidden border border-[#23262B]">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#23262B] px-5 py-3.5">
              <div className="flex items-center gap-1 p-1 rounded-lg bg-[#1B1E23]">
                {(
                  [
                    { id: 'oop', label: 'OOP Wallet' },
                    { id: 'pandas', label: 'Pandas' },
                    { id: 'json', label: 'JSON' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveModule(tab.id)}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A5FA] ${
                      activeModule === tab.id
                        ? 'bg-[#2563EB] text-white'
                        : 'text-[#9CA3AF] hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    onAskAi(
                      `Explain this Python snippet line-by-line in simple terms:\n\n\`\`\`python\n${displayedCode}\n\`\`\``,
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#2E333B] bg-[#1B1E23] px-3 py-1.5 text-xs font-medium text-[#93C5FD] hover:bg-[#262A31] hover:text-white transition-colors whitespace-nowrap"
                >
                  Explain with AI
                </button>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#2E333B] bg-[#1B1E23] px-3 py-1.5 text-xs font-medium text-[#E5E7EB] hover:bg-[#262A31] transition-colors whitespace-nowrap"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#34D399]" aria-hidden="true" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      Copy code
                    </>
                  )}
                </button>
              </div>
            </div>

            <pre className="flex-1 overflow-x-auto p-5 sm:p-6 font-mono text-[13px] leading-relaxed text-[#E5E7EB]">
              <code>{displayedCode}</code>
            </pre>

            <div className="border-t border-[#23262B] bg-[#0B0C0E] px-5 py-4 font-mono text-xs tabular-nums text-[#D1D5DB]">
              <span className="text-[#60A5FA] mr-2">Output:</span>
              {activeModule === 'oop' && <span>{walletLog}</span>}
              {activeModule === 'pandas' && (
                <span>
                  avg={pandasStats.average} · top={pandasStats.top.name} ({pandasStats.top.score}) · rows={pandasStats.count}
                </span>
              )}
              {activeModule === 'json' && (
                <span>
                  Saved profile.json ({jsonIncludeVault ? '5 keys' : '3 keys'} · focus=&quot;{jsonFocus || '—'}&quot;)
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
