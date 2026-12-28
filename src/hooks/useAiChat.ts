import { useRef, useState } from 'react';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  isError?: boolean;
  retryPrompt?: string;
}

export type ResponseMode = 'auto' | 'hinglish' | 'simple';

const INITIAL_WELCOME: ChatMessage = {
  id: 'welcome',
  role: 'assistant',
  text: 'Hi! Main Krishna ka AI Assistant hoon. Aap mujhse **kuchh bhi** pooch sakte hain — Python coding aur debugging, math ya study concepts, career roadmap, ya Krishna ke 26 projects mein se kisi ka bhi architecture. English, Hindi, ya Hinglish mein poochiye!',
};

export function useAiChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_WELCOME]);
  const [input, setInput] = useState('');
  const [mode, setMode] = useState<ResponseMode>('auto');
  const [isStreaming, setIsStreaming] = useState(false);

  const abortRef = useRef<AbortController | null>(null);

  const sendMessage = async (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed || isStreaming) return;

    const historySnapshot = messages
      .filter((m) => m.id !== 'welcome' && !m.isError && m.text.trim().length > 0)
      .slice(-8)
      .map((m) => ({ role: m.role, text: m.text }));

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };
    const assistantId = `assistant-${Date.now() + 1}`;

    setMessages((prev) => [
      ...prev,
      userMsg,
      { id: assistantId, role: 'assistant', text: '' },
    ]);
    setInput('');
    setIsStreaming(true);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const response = await fetch('/api/assistant/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: historySnapshot,
          mode,
        }),
        signal: controller.signal,
      });

      if (!response.ok) {
        const errBody = (await response.json().catch(() => null)) as { error?: string } | null;
        throw new Error(errBody?.error || `Request failed (${response.status})`);
      }

      const reader = response.body?.getReader();
      if (!reader) {
        throw new Error('Streaming response is unavailable.');
      }

      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const events = buffer.split('\n\n');
        buffer = events.pop() ?? '';

        for (const rawEvent of events) {
          const line = rawEvent
            .split('\n')
            .find((l) => l.startsWith('data: '));
          if (!line) continue;

          const data = JSON.parse(line.slice(6)) as {
            type: 'delta' | 'done' | 'error';
            text?: string;
            error?: string;
          };

          if (data.type === 'delta' && data.text) {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantId ? { ...m, text: m.text + data.text } : m,
              ),
            );
          } else if (data.type === 'error') {
            throw new Error(data.error || 'Assistant encountered an error.');
          }
        }
      }
    } catch (err: unknown) {
      if ((err as { name?: string })?.name === 'AbortError') {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId && !m.text
              ? { ...m, text: 'Response stopped.' }
              : m,
          ),
        );
      } else {
        const errorText =
          err instanceof Error ? err.message : 'Something went wrong. Please try again.';
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId
              ? { ...m, text: errorText, isError: true, retryPrompt: trimmed }
              : m,
          ),
        );
      }
    } finally {
      abortRef.current = null;
      setIsStreaming(false);
    }
  };

  const retryPrompt = (prompt: string, errorMessageId: string) => {
    if (isStreaming) return;
    setMessages((prev) => prev.filter((m) => m.id !== errorMessageId));
    void sendMessage(prompt);
  };

  const stopStreaming = () => {
    abortRef.current?.abort();
  };

  const resetChat = () => {
    abortRef.current?.abort();
    setIsStreaming(false);
    setMessages([
      {
        id: 'welcome',
        role: 'assistant',
        text: 'Conversation cleared. Poochiye kuchh bhi — Python code, project ideas, study concepts, ya Krishna ke kisi bhi project ke baare mein!',
      },
    ]);
  };

  return {
    messages,
    input,
    setInput,
    mode,
    setMode,
    isStreaming,
    sendMessage,
    retryPrompt,
    stopStreaming,
    resetChat,
  };
}
