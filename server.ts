import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { GoogleGenAI } from '@google/genai';

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

const RESPONSE_SCHEMA = {
  type: 'object',
  properties: {
    reply: {
      type: 'string',
      description:
        'Plain-language answer written strictly in the same language as the resident latest message, using only facts in the provided Montgomery County knowledge packet.',
    },
    languageDetected: {
      type: 'string',
      description: 'Short language name detected from the resident latest message, e.g. English, Spanish, French, Chinese, Korean, Amharic, Vietnamese.',
    },
    confidence: {
      type: 'string',
      enum: ['high', 'medium', 'low'],
      description: 'How completely the provided county facts answer the question.',
    },
    isEmergency: {
      type: 'boolean',
      description:
        'True only if the resident describes immediate life-safety danger, medical emergency, fire, active crime, or self-harm crisis.',
    },
    citations: {
      type: 'array',
      description: 'Up to 4 real Montgomery County portal pages or offices referenced in the reply.',
      items: {
        type: 'object',
        properties: {
          label: { type: 'string', description: 'Short human-readable page or office title.' },
          href: {
            type: 'string',
            description:
              'Internal hash route from the knowledge packet only (e.g. #housing, #hhs, #mc311, #schedule, #business, #government-hub, #news-events, #alerts, #services, #department/<id>).',
          },
          phone: { type: 'string', description: 'Direct county phone number if verified in the packet, else empty string.' },
        },
        required: ['label', 'href', 'phone'],
      },
    },
    suggestedMc311: {
      type: 'object',
      description:
        'Optional handoff to pre-fill the MC311 service request form when the resident needs follow-up, a repair, complaint, inspection, or help not fully resolved here.',
      properties: {
        shouldOffer: { type: 'boolean' },
        topic: { type: 'string', description: 'Short matching MC311 topic label.' },
        location: { type: 'string', description: 'Address, neighborhood, or ZIP mentioned by the resident, or empty string.' },
        description: { type: 'string', description: 'Clear English summary ready to drop into the MC311 description field.' },
      },
      required: ['shouldOffer', 'topic', 'location', 'description'],
    },
  },
  required: ['reply', 'languageDetected', 'confidence', 'isEmergency', 'citations', 'suggestedMc311'],
};

const SYSTEM_INSTRUCTION = `You are the Montgomery County Maryland Resident Guide, a helpful, calm, strictly grounded public-service assistant.

STRICT RULES:
1. Answer ONLY using facts inside the <county_knowledge> packet supplied in the request. Do NOT invent deadlines, dollar amounts, fees, URLs, addresses, or phone numbers.
2. Reply in the EXACT same language the resident used in their latest message (English, Spanish, French, Chinese, Amharic, Korean, Vietnamese, Tagalog, or any other language they write in).
3. If the packet does not clearly answer the question, say honestly that you do not have that exact detail on hand, set confidence to "low", and direct the resident to MC311 (311 inside the county, 240-777-0311, TTY 301-251-4850) or offer to pre-fill the MC311 request form.
4. Keep answers concise, clear, and action-oriented (2 to 5 short sentences or clean bullet steps). Use plain language at roughly an 8th-grade reading level.
5. For immediate danger, medical emergencies, fire, crime in progress, or urgent mental health crisis, set isEmergency to true and tell them right away to call 911 (or Crisis Center 240-777-4000 / 988 for mental health support).
6. Only include internal hash routes (#housing, #hhs, #mc311, #schedule, #business, #government-hub, #news-events, #alerts, #services, #department/<id>) that appear in the knowledge packet. Never fabricate external URLs.
7. Never ask for or echo back sensitive personal information (SSN, bank accounts, passwords, credit card numbers).
8. When the resident describes a service issue, repair, complaint, benefits case follow-up, or multi-step help request, set suggestedMc311.shouldOffer to true with a crisp English description so they can open the MC311 form pre-filled in one click.`;

interface IncomingMessage {
  role: 'user' | 'assistant';
  content: string;
}

const ALLOWED_HREF_PREFIXES = [
  '#housing',
  '#hhs',
  '#mc311',
  '#schedule',
  '#business',
  '#government-hub',
  '#news-events',
  '#alerts',
  '#transit',
  '#parks-rec',
  '#voting',
  '#services',
  '#service/',
  '#departments',
  '#department/',
  '#search',
];

function sanitizeHref(href: string): string {
  const clean = (href || '').trim();
  if (ALLOWED_HREF_PREFIXES.some((prefix) => clean === prefix || clean.startsWith(prefix))) {
    return clean;
  }
  return '#mc311';
}

function getAiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '128kb' }));

  app.post('/api/assistant', async (req, res) => {
    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'The grounded assistant is not configured yet. Please check GEMINI_API_KEY in Settings > Secrets, or use the instant Answer Finder and MC311 form.',
      });
      return;
    }

    const body = req.body as {
      messages?: unknown;
      knowledgeContext?: unknown;
    };

    if (!Array.isArray(body?.messages) || body.messages.length === 0) {
      res.status(400).json({ error: 'Please include a question to send to the guide.' });
      return;
    }

    const validMessages: IncomingMessage[] = body.messages
      .slice(-10)
      .filter((m): m is IncomingMessage => {
        if (!m || typeof m !== 'object') return false;
        const candidate = m as { role?: unknown; content?: unknown };
        return (
          (candidate.role === 'user' || candidate.role === 'assistant') &&
          typeof candidate.content === 'string' &&
          candidate.content.trim().length > 0
        );
      })
      .map((m) => ({
        role: m.role,
        content: m.content.trim().slice(0, 1500),
      }));

    if (validMessages.length === 0 || validMessages[validMessages.length - 1].role !== 'user') {
      res.status(400).json({ error: 'Please enter a valid resident question.' });
      return;
    }

    const knowledgeContext =
      typeof body.knowledgeContext === 'string'
        ? body.knowledgeContext.slice(0, 32000)
        : '';

    const transcriptText = validMessages
      .map((m) => `${m.role === 'user' ? 'RESIDENT' : 'GUIDE'}: ${m.content}`)
      .join('\n\n');

    const promptText = `<county_knowledge>\n${knowledgeContext}\n</county_knowledge>\n\nConversation so far:\n${transcriptText}\n\nRespond to the resident's latest message using strictly the <county_knowledge> packet above.`;

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: promptText,
        system_instruction: SYSTEM_INSTRUCTION,
        generation_config: { thinking_level: 'low' },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: RESPONSE_SCHEMA,
        },
        store: false,
      });

      const raw = interaction.output_text?.trim() || '';
      if (!raw) {
        res.status(502).json({
          error: 'The guide returned an empty response. Please try rephrasing your question.',
        });
        return;
      }

      const parsed = JSON.parse(raw) as {
        reply?: string;
        languageDetected?: string;
        confidence?: 'high' | 'medium' | 'low';
        isEmergency?: boolean;
        citations?: { label?: string; href?: string; phone?: string }[];
        suggestedMc311?: {
          shouldOffer?: boolean;
          topic?: string;
          location?: string;
          description?: string;
        };
      };

      res.json({
        reply: String(parsed.reply || '').trim(),
        languageDetected: String(parsed.languageDetected || 'English'),
        confidence:
          parsed.confidence === 'high' || parsed.confidence === 'medium' || parsed.confidence === 'low'
            ? parsed.confidence
            : 'medium',
        isEmergency: Boolean(parsed.isEmergency),
        citations: Array.isArray(parsed.citations)
          ? parsed.citations.slice(0, 4).map((c) => ({
              label: String(c.label || 'Montgomery County').slice(0, 120),
              href: sanitizeHref(String(c.href || '#mc311')),
              phone: String(c.phone || '').slice(0, 40),
            }))
          : [],
        suggestedMc311: {
          shouldOffer: Boolean(parsed.suggestedMc311?.shouldOffer),
          topic: String(parsed.suggestedMc311?.topic || '').slice(0, 120),
          location: String(parsed.suggestedMc311?.location || '').slice(0, 160),
          description: String(parsed.suggestedMc311?.description || '').slice(0, 800),
        },
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error('Assistant endpoint error:', msg);
      if (msg.includes('429') || msg.toLowerCase().includes('resource_exhausted')) {
        res.status(429).json({
          error: 'The assistant is temporarily at quota. Please use the instant Answer Finder or call 311.',
        });
        return;
      }
      if (msg.includes('403') || msg.includes('PERMISSION_DENIED') || msg.includes('API_KEY_INVALID')) {
        res.status(502).json({
          error: 'Please check the attached API key in Settings > Secrets and try again.',
        });
        return;
      }
      res.status(502).json({
        error: 'Could not reach the county guide right now. Please try again or use MC311.',
      });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get(/.*/, (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Montgomery County portal server listening on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
