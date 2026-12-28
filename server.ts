import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

const SYSTEM_INSTRUCTION = `You are Krishna Raykwar's (codewithkrishna-ml) fast AI Assistant on his portfolio website.
Krishna: 16 y/o Python & OOP developer in India ("Age is just a number; code is what defines your logic."), 100 Days of Code completed, GitHub: https://github.com/codewithkrishna-ml, LinkedIn: https://www.linkedin.com/in/krishna-raykwar-246b39445.
26 Python Projects: Finance (Bank Account, WealthMatrix Budget, Insurance Claim, ATM, Stock Portfolio), Operations (LogiMatrix Warehouse, Smart Parking & EV Charging, GoRide Core, Virtual Garage, Hospital Database, Job Portal, Payroll & Attendance), Commerce (Cloud Kitchen Billing, E-Commerce Cart, Smart Vending Machine, Movie Ticket Booking), Learning (University Management, LMS Course Manager, Learning Progress Tracker, Student Performance, Online Exam, School Library, Library OOP), Tools (Smart Chess, ShadowLock Vault, Python Calculator).
Stack & Tools: Python 3, OOP, Pandas, NumPy, SQL, JSON/CSV, Regex, VS Code, Replit, GitHub, Google AI Studio, Gemini, GitHub Copilot, ChatGPT, Microsoft Copilot, and Kimi.
Rules: Answer anything (coding, math, study, general knowledge, or Krishna's projects). Be fast, direct, and concise unless asked for deep detail. Match the user's language (English, Hindi, or Hinglish).`;

interface ChatHistoryTurn {
  role: 'user' | 'assistant';
  text: string;
}

function buildConversationInput(
  message: string,
  history: ChatHistoryTurn[],
  mode: string,
): string {
  const modeHint =
    mode === 'hinglish'
      ? '[Response preference: Reply in natural, friendly Hinglish (Hindi written in English script) so it feels easy and conversational.]\n\n'
      : mode === 'simple'
        ? '[Response preference: Explain simply step-by-step with clear examples suitable for a student or beginner.]\n\n'
        : '';

  const recent = history.slice(-8);
  if (recent.length === 0) {
    return `${modeHint}${message}`;
  }

  const transcript = recent
    .map((t) => `${t.role === 'user' ? 'User' : 'Assistant'}: ${t.text}`)
    .join('\n\n');

  return `${modeHint}Previous conversation:\n${transcript}\n\nUser: ${message}`;
}

async function startServer() {
  const app = express();
  const httpServer = http.createServer(app);
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.post('/api/notify-inquiry', async (req, res) => {
    const webhookUrl = process.env.NOTIFY_WEBHOOK_URL?.trim();
    if (!webhookUrl) {
      res.json({ delivered: false, reason: 'webhook_not_configured' });
      return;
    }

    const body = req.body as {
      senderName?: unknown;
      senderEmail?: unknown;
      topic?: unknown;
      message?: unknown;
    };

    const senderName = typeof body?.senderName === 'string' ? body.senderName.trim().slice(0, 80) : '';
    const senderEmail = typeof body?.senderEmail === 'string' ? body.senderEmail.trim().slice(0, 120) : '';
    const topic = typeof body?.topic === 'string' ? body.topic.trim().slice(0, 50) : 'Inquiry';
    const message = typeof body?.message === 'string' ? body.message.trim().slice(0, 500) : '';

    if (!senderName || !senderEmail || !message) {
      res.status(400).json({ error: 'Missing required fields.' });
      return;
    }

    try {
      const content = `New Portfolio Inquiry (${topic})\nFrom: ${senderName} (${senderEmail})\nMessage: ${message}`;
      await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content, text: content }),
      });
      res.json({ delivered: true });
    } catch {
      res.json({ delivered: false, reason: 'webhook_failed' });
    }
  });

  app.post('/api/assistant/chat', async (req, res) => {
    const body = req.body as {
      message?: unknown;
      history?: unknown;
      mode?: unknown;
    };

    const message = typeof body?.message === 'string' ? body.message.trim() : '';
    if (!message) {
      res.status(400).json({ error: 'Please enter a message before sending.' });
      return;
    }
    if (message.length > 6000) {
      res.status(400).json({ error: 'Message is too long. Please keep it under 6,000 characters.' });
      return;
    }

    const rawHistory = Array.isArray(body?.history) ? body.history : [];
    const history: ChatHistoryTurn[] = rawHistory
      .filter(
        (item): item is ChatHistoryTurn =>
          Boolean(item) &&
          typeof item === 'object' &&
          ((item as ChatHistoryTurn).role === 'user' ||
            (item as ChatHistoryTurn).role === 'assistant') &&
          typeof (item as ChatHistoryTurn).text === 'string',
      )
      .slice(-4)
      .map((item) => ({
        role: item.role,
        text: item.text.slice(0, 1500),
      }));

    const mode = typeof body?.mode === 'string' ? body.mode : 'auto';
    const ai = getGeminiClient();

    if (!ai) {
      res.status(500).json({
        error:
          'Gemini API key is not configured yet. Please check GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    res.flushHeaders?.();

    const writeEvent = (payload: Record<string, unknown>) => {
      res.write(`data: ${JSON.stringify(payload)}\n\n`);
    };

    const isTransientError = (err: unknown): boolean => {
      const e = err as { status?: number; code?: number; message?: string };
      const status = e?.status ?? e?.code;
      const msg = (e?.message || '').toLowerCase();
      return (
        status === 503 ||
        status === 500 ||
        status === 502 ||
        status === 504 ||
        msg.includes('503') ||
        msg.includes('high demand') ||
        msg.includes('unavailable') ||
        msg.includes('overloaded')
      );
    };

    const promptInput = buildConversationInput(message, history, mode);
    const attempts: {
      model: 'gemini-3.5-flash-lite' | 'gemini-4-hydrogen';
      thinkingLevel?: 'low';
    }[] = [
      { model: 'gemini-3.5-flash-lite' },
      { model: 'gemini-4-hydrogen', thinkingLevel: 'low' },
    ];

    let emittedAnyText = false;
    let lastError: unknown = null;

    for (const attempt of attempts) {
      try {
        const stream = await ai.interactions.create({
          model: attempt.model,
          input: promptInput,
          system_instruction: SYSTEM_INSTRUCTION,
          ...(attempt.thinkingLevel
            ? { generation_config: { thinking_level: attempt.thinkingLevel } }
            : {}),
          stream: true,
          store: false,
        });

        for await (const event of stream) {
          if (
            event.event_type === 'step.delta' &&
            event.delta?.type === 'text' &&
            event.delta.text
          ) {
            emittedAnyText = true;
            writeEvent({ type: 'delta', text: event.delta.text });
          }
        }

        writeEvent({ type: 'done' });
        res.end();
        return;
      } catch (err: unknown) {
        lastError = err;
        if (emittedAnyText || !isTransientError(err)) {
          break;
        }
      }
    }

    const errorObj = lastError as { status?: number; message?: string };
    const status = errorObj?.status;
    let userMessage =
      errorObj?.message || 'Unable to generate a response right now. Please try again.';

    if (status === 400 || status === 403) {
      userMessage =
        'API key error (400/403). Please verify your GEMINI_API_KEY in the Settings > Secrets panel.';
    } else if (status === 429) {
      userMessage =
        'Rate limit reached (429). Please wait a few seconds and try again.';
    } else if (isTransientError(lastError)) {
      userMessage =
        'AI servers are temporarily busy right now. Please click Retry in a moment.';
    }

    writeEvent({ type: 'error', error: userMessage });
    res.end();
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false, ws: { server: httpServer } },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
