import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { buildAssistantKnowledgeContext, SITE_CONFIG } from './src/data/northstarConfig';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

interface ChatMessageInput {
  role: 'user' | 'model';
  text: string;
}

const SYSTEM_INSTRUCTION = [
  `You are "Ask Northstar", the helpful customer support and product assistant for ${SITE_CONFIG.legalName}.`,
  `Your role:`,
  `- Help clinicians, clinics, hospitals, and buyers find surgical instruments from the Northstar catalog below.`,
  `- Answer questions about prices, stock status, specifications, shipping, returns, warranties, and bulk quote requests.`,
  `- Explain clearly how sellers can list surplus or used equipment in the "Sell to Us" section (#sell).`,
  `- Guide users to check order statuses in the Support section (#support), including the sample order IDs NS-1042, NS-1087, and NS-1104.`,
  `- If a user needs human assistance, a formal quote, or custom verification, remind them they can use the "Jump to Human Support" button inside this chat.`,
  `- Keep replies concise, clear, calm, and trustworthy (2–5 short sentences or compact bullet points).`,
  `- Never invent reviews, compliance certificate numbers (ISO/FDA/CE), or products not listed below.`,
  `- Never ask for API keys or sensitive patient data (PHI).`,
  ``,
  buildAssistantKnowledgeContext(),
].join('\n');

function createGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function sanitizeMessages(raw: unknown): ChatMessageInput[] | null {
  if (!Array.isArray(raw) || raw.length === 0 || raw.length > 24) {
    return null;
  }

  const sanitized: ChatMessageInput[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') return null;
    const role = (item as Record<string, unknown>).role;
    const text = (item as Record<string, unknown>).text;
    if ((role !== 'user' && role !== 'model') || typeof text !== 'string') {
      return null;
    }
    const trimmed = text.trim();
    if (!trimmed) continue;
    sanitized.push({ role, text: trimmed.slice(0, 2000) });
  }

  if (sanitized.length === 0 || sanitized[sanitized.length - 1].role !== 'user') {
    return null;
  }

  return sanitized;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  app.post('/api/chat', async (req: Request, res: Response) => {
    const messages = sanitizeMessages(req.body?.messages);
    if (!messages) {
      res.status(400).json({ error: 'Please send a valid message history ending with a user message.' });
      return;
    }

    const ai = createGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'The Northstar AI assistant is currently unavailable because GEMINI_API_KEY is not configured. Please use Human Support below.',
      });
      return;
    }

    try {
      const inputBlocks = messages.map((msg) =>
        msg.role === 'user'
          ? {
              type: 'user_input' as const,
              content: [{ type: 'text' as const, text: msg.text }],
            }
          : {
              type: 'model_output' as const,
              content: [{ type: 'text' as const, text: msg.text }],
            },
      );

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: inputBlocks.length === 1 ? messages[0].text : inputBlocks,
        system_instruction: SYSTEM_INSTRUCTION,
        generation_config: {
          thinking_level: 'minimal',
        },
        store: false,
      });

      const reply = interaction.output_text?.trim();
      if (!reply) {
        res.status(502).json({
          error: 'No response was returned by the assistant. Please try again or reach Human Support.',
        });
        return;
      }

      res.json({ reply });
    } catch (error: unknown) {
      const errObj = error as { status?: number; message?: string };
      console.error('Gemini chat API error:', errObj?.message ?? error);

      if (errObj?.status === 429) {
        res.status(429).json({
          error: 'The assistant is busy right now (rate limit reached). Please wait a moment or use Human Support.',
        });
        return;
      }

      if (errObj?.status === 400 || errObj?.status === 403) {
        res.status(502).json({
          error: 'The assistant service could not authenticate. Check your GEMINI_API_KEY in Settings > Secrets, or reach Human Support.',
        });
        return;
      }

      res.status(502).json({
        error: 'Unable to reach the assistant right now. Please try again or jump to Human Support.',
      });
    }
  });

  if (isProduction) {
    const distPath = path.resolve(__dirname);
    const publicDir = fs.existsSync(path.join(distPath, 'index.html'))
      ? distPath
      : path.resolve(__dirname, 'dist');

    app.use(express.static(publicDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(publicDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Northstar server running at http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Northstar server:', err);
  process.exit(1);
});
