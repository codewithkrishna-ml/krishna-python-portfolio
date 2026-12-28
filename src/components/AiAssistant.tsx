import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { ArrowUp, Check, Copy, RotateCcw, Square, X } from 'lucide-react';
import type { ChatMessage, ResponseMode } from '../hooks/useAiChat';

const STARTER_PROMPTS = [
  'Explain Krishna’s Smart Chess or Banking OOP design',
  'Help me understand Python classes with a real-life example',
  '16 saal ki age mein coding aur ML kaise seekhna chahiye?',
  'Explain how REST APIs work in simple steps',
];

function FormattedMessage({ text }: { text: string }) {
  const [copiedBlockIndex, setCopiedBlockIndex] = useState<number | null>(null);

  const parts = text.split(/(```[\s\S]*?```)/g);

  const renderInline = (line: string, keyPrefix: string) => {
    const tokens = line.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
    return tokens.map((token, idx) => {
      if (token.startsWith('`') && token.endsWith('`') && token.length >= 2) {
        return (
          <code
            key={`${keyPrefix}-code-${idx}`}
            className="rounded bg-[#EFEFE9] px-1.5 py-0.5 font-mono text-[13px] text-[#141517]"
          >
            {token.slice(1, -1)}
          </code>
        );
      }
      if (token.startsWith('**') && token.endsWith('**') && token.length >= 4) {
        return (
          <strong key={`${keyPrefix}-bold-${idx}`} className="font-semibold text-[#141517]">
            {token.slice(2, -2)}
          </strong>
        );
      }
      return <span key={`${keyPrefix}-txt-${idx}`}>{token}</span>;
    });
  };

  const handleCopyCode = async (code: string, idx: number) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedBlockIndex(idx);
      window.setTimeout(() => setCopiedBlockIndex(null), 1500);
    } catch {
      setCopiedBlockIndex(null);
    }
  };

  return (
    <div className="space-y-3 text-[15px] leading-relaxed text-[#2C2F36]">
      {parts.map((part, idx) => {
        if (part.startsWith('```') && part.endsWith('```')) {
          const lines = part.slice(3, -3).split('\n');
          const firstLine = lines[0]?.trim() ?? '';
          const hasLang = /^[a-zA-Z0-9_-]+$/.test(firstLine);
          const lang = hasLang ? firstLine : 'code';
          const codeBody = (hasLang ? lines.slice(1) : lines).join('\n').trim();

          return (
            <div
              key={`block-${idx}`}
              className="overflow-hidden rounded-lg border border-[#23262B] bg-[#111315] text-[#F3F4F6]"
            >
              <div className="flex items-center justify-between border-b border-[#23262B] px-3.5 py-2">
                <span className="font-mono text-xs text-[#9CA3AF]">{lang}</span>
                <button
                  type="button"
                  onClick={() => handleCopyCode(codeBody, idx)}
                  className="inline-flex items-center gap-1 text-xs text-[#D1D5DB] hover:text-white transition-colors"
                >
                  {copiedBlockIndex === idx ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#34D399]" aria-hidden="true" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      Copy
                    </>
                  )}
                </button>
              </div>
              <pre className="overflow-x-auto p-3.5 font-mono text-[13px] leading-relaxed">
                <code>{codeBody}</code>
              </pre>
            </div>
          );
        }

        const paragraphs = part
          .split(/\n{2,}/)
          .map((p) => p.trim())
          .filter(Boolean);

        return paragraphs.map((para, pIdx) => {
          const lines = para.split('\n');
          const isList = lines.every(
            (l) => l.trim().startsWith('- ') || l.trim().startsWith('* ') || /^\d+\.\s/.test(l.trim()),
          );

          if (isList) {
            return (
              <ul key={`list-${idx}-${pIdx}`} className="space-y-1.5 pl-4 list-disc">
                {lines.map((line, lIdx) => (
                  <li key={`li-${lIdx}`}>
                    {renderInline(line.trim().replace(/^(-|\*|\d+\.)\s+/, ''), `li-${idx}-${pIdx}-${lIdx}`)}
                  </li>
                ))}
              </ul>
            );
          }

          return (
            <p key={`p-${idx}-${pIdx}`} className="whitespace-pre-line">
              {renderInline(para, `p-${idx}-${pIdx}`)}
            </p>
          );
        });
      })}
    </div>
  );
}

interface ChatFeedProps {
  messages: ChatMessage[];
  input: string;
  setInput: (val: string) => void;
  mode: ResponseMode;
  setMode: (mode: ResponseMode) => void;
  isStreaming: boolean;
  onSend: (text: string) => void;
  onRetry: (prompt: string, errorId: string) => void;
  onStop: () => void;
  onReset: () => void;
  inputId: string;
  compact?: boolean;
}

function ChatWorkbench({
  messages,
  input,
  setInput,
  mode,
  setMode,
  isStreaming,
  onSend,
  onRetry,
  onStop,
  onReset,
  inputId,
  compact = false,
}: ChatFeedProps) {
  const feedRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (feedRef.current) {
      feedRef.current.scrollTop = feedRef.current.scrollHeight;
    }
  }, [messages, isStreaming]);

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      onSend(input);
    }
  };

  return (
    <div
      className={`flex flex-col bg-white overflow-hidden ${
        compact
          ? 'h-full'
          : 'rounded-xl border border-[#E5E5DF] min-h-[440px] max-h-[580px]'
      }`}
    >
      {compact && (
        <div className="flex items-center justify-between gap-2 border-b border-[#E5E5DF] bg-[#F8F8F5] px-4 py-2.5">
          <div className="flex items-center gap-1 p-0.5 rounded-md bg-[#EFEFE9]">
            {(
              [
                { id: 'auto', label: 'Auto' },
                { id: 'hinglish', label: 'Hinglish' },
                { id: 'simple', label: 'Simple' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setMode(opt.id)}
                className={`rounded px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                  mode === opt.id
                    ? 'bg-white text-[#141517] shadow-sm'
                    : 'text-[#52565E] hover:text-[#141517]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1 text-xs font-medium text-[#52565E] hover:text-[#141517] whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            New chat
          </button>
        </div>
      )}

      <div
        ref={feedRef}
        className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4"
        aria-live="polite"
      >
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={
              msg.role === 'user'
                ? 'ml-auto max-w-[85%] rounded-xl bg-[#141517] px-4 py-3 text-[15px] leading-relaxed text-white'
                : `mr-auto max-w-[94%] rounded-xl border px-4 py-3.5 ${
                    msg.isError
                      ? 'border-red-200 bg-red-50 text-red-900'
                      : 'border-[#EAEAE3] bg-[#F8F8F5] text-[#141517]'
                  }`
            }
          >
            <p
              className={`text-[11px] font-mono mb-1.5 ${
                msg.role === 'user' ? 'text-white/70' : 'text-[#6B707A]'
              }`}
            >
              {msg.role === 'user' ? 'You' : 'AI Assistant'}
            </p>
            {msg.role === 'user' ? (
              <p className="whitespace-pre-wrap">{msg.text}</p>
            ) : msg.text ? (
              <div className="space-y-3">
                <FormattedMessage text={msg.text} />
                {msg.isError && msg.retryPrompt && (
                  <button
                    type="button"
                    onClick={() => onRetry(msg.retryPrompt!, msg.id)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#141517] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#2563EB] transition-colors"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    Retry
                  </button>
                )}
              </div>
            ) : (
              <p className="text-sm text-[#6B707A]">Thinking...</p>
            )}
          </div>
        ))}

        {compact && messages.length <= 1 && (
          <div className="pt-2 space-y-2">
            <p className="text-xs font-semibold text-[#6B707A]">Quick Prompts</p>
            <div className="flex flex-col gap-2">
              {STARTER_PROMPTS.slice(0, 3).map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  disabled={isStreaming}
                  onClick={() => onSend(prompt)}
                  className="rounded-lg border border-[#E5E5DF] bg-white px-3.5 py-2.5 text-left text-xs font-medium text-[#141517] hover:border-[#2563EB] hover:text-[#2563EB] disabled:opacity-50 transition-colors"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSend(input);
        }}
        className="border-t border-[#E5E5DF] bg-[#F8F8F5] p-3.5 sm:p-4"
      >
        <div className="flex items-end gap-2.5">
          <label htmlFor={inputId} className="sr-only">
            Ask the AI assistant anything
          </label>
          <textarea
            id={inputId}
            rows={2}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Kuchh bhi poochiye... (Python, math, project idea, ya general question)"
            className="flex-1 resize-none rounded-lg border border-[#DCDCD5] bg-white px-3.5 py-2.5 text-sm text-[#141517] placeholder:text-[#7D828C] focus:border-[#2563EB] focus:outline-none"
          />

          {isStreaming ? (
            <button
              type="button"
              onClick={onStop}
              aria-label="Stop generating"
              className="inline-flex h-11 items-center gap-1.5 rounded-lg bg-[#141517] px-4 text-xs font-medium text-white hover:bg-red-700 transition-colors whitespace-nowrap shrink-0"
            >
              <Square className="h-3.5 w-3.5" aria-hidden="true" />
              Stop
            </button>
          ) : (
            <button
              type="submit"
              disabled={!input.trim()}
              aria-label="Send message"
              className="inline-flex h-11 items-center gap-1.5 rounded-lg bg-[#141517] px-4 text-xs font-medium text-white hover:bg-[#2563EB] disabled:opacity-40 disabled:hover:bg-[#141517] transition-colors whitespace-nowrap shrink-0"
            >
              Ask
              <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </form>
    </div>
  );
}

interface AiAssistantSectionProps {
  chat: {
    messages: ChatMessage[];
    input: string;
    setInput: (val: string) => void;
    mode: ResponseMode;
    setMode: (mode: ResponseMode) => void;
    isStreaming: boolean;
    sendMessage: (promptText: string) => void;
    retryPrompt: (prompt: string, errorId: string) => void;
    stopStreaming: () => void;
    resetChat: () => void;
  };
}

export function AiAssistantSection({ chat }: AiAssistantSectionProps) {
  return (
    <section id="assistant" className="border-t border-[#E5E5DF] py-16 lg:py-20 bg-white">
      <div className="mx-auto max-w-[1200px] px-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between mb-10">
          <div>
            <p className="text-xs font-medium tracking-wide text-[#2563EB] mb-2">
              Ask Anything AI · Portfolio &amp; Knowledge Assistant
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#141517] [text-wrap:balance]">
              Ask anything — right from the top.
            </h2>
          </div>
          <p className="max-w-md text-[15px] leading-relaxed text-[#52565E]">
            Ask about Krishna&apos;s 26 Python projects, debug code, or ask any study or general question in English, Hindi, or Hinglish.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-4 flex flex-col justify-between gap-6">
            <div className="space-y-5">
              <div>
                <p className="text-xs font-semibold tracking-wide text-[#6B707A] mb-2.5">
                  Response Style
                </p>
                <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-[#EFEFE9]">
                  {(
                    [
                      { id: 'auto', label: 'Auto' },
                      { id: 'hinglish', label: 'Hinglish' },
                      { id: 'simple', label: 'Simple' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => chat.setMode(opt.id)}
                      className={`rounded-md px-2.5 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                        chat.mode === opt.id
                          ? 'bg-white text-[#141517] shadow-sm'
                          : 'text-[#52565E] hover:text-[#141517]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold tracking-wide text-[#6B707A] mb-2.5">
                  Try Asking
                </p>
                <div className="flex flex-col gap-2">
                  {STARTER_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      disabled={chat.isStreaming}
                      onClick={() => chat.sendMessage(prompt)}
                      className="rounded-lg border border-[#E5E5DF] bg-[#F8F8F5] px-4 py-3 text-left text-sm text-[#141517] hover:border-[#2563EB] hover:bg-white hover:text-[#2563EB] disabled:opacity-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="border-t border-[#E5E5DF] pt-4 flex items-center justify-between text-xs text-[#6B707A]">
              <span>Also accessible via the bottom-right Ask AI button</span>
              <button
                type="button"
                onClick={chat.resetChat}
                className="inline-flex items-center gap-1.5 font-medium text-[#141517] hover:text-[#2563EB] transition-colors whitespace-nowrap"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                New chat
              </button>
            </div>
          </div>

          <div className="lg:col-span-8">
            <ChatWorkbench
              messages={chat.messages}
              input={chat.input}
              setInput={chat.setInput}
              mode={chat.mode}
              setMode={chat.setMode}
              isStreaming={chat.isStreaming}
              onSend={chat.sendMessage}
              onRetry={chat.retryPrompt}
              onStop={chat.stopStreaming}
              onReset={chat.resetChat}
              inputId="ai-section-input"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

interface AiAssistantDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  chat: AiAssistantSectionProps['chat'];
}

export function AiAssistantDrawer({
  isOpen,
  onClose,
  chat,
}: AiAssistantDrawerProps) {
  useEffect(() => {
    const onKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="ai-drawer-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
      className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-[2px]"
    >
      <div className="flex h-full w-full max-w-[460px] flex-col bg-white border-l border-[#E5E5DF] shadow-2xl">
        <div className="flex items-center justify-between gap-3 border-b border-[#E5E5DF] px-5 py-4">
          <div>
            <h2
              id="ai-drawer-title"
              className="font-display text-lg font-semibold text-[#141517]"
            >
              Ask Anything AI
            </h2>
            <p className="text-xs text-[#6B707A]">
              Chat from anywhere on Krishna&apos;s portfolio
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close AI chat drawer"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E5E5DF] text-[#52565E] hover:bg-[#F3F3EE] hover:text-[#141517] transition-colors"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 min-h-0">
          <ChatWorkbench
            messages={chat.messages}
            input={chat.input}
            setInput={chat.setInput}
            mode={chat.mode}
            setMode={chat.setMode}
            isStreaming={chat.isStreaming}
            onSend={chat.sendMessage}
            onRetry={chat.retryPrompt}
            onStop={chat.stopStreaming}
            onReset={chat.resetChat}
            inputId="ai-drawer-input"
            compact
          />
        </div>
      </div>
    </div>
  );
}
