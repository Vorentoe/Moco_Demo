import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { GoogleGenAI } from '@google/genai';
import { createAiLimits } from './server/aiLimits.ts';
import { createFirebaseVerifier } from './server/auth.ts';
import { createCollectionDayRouter } from './server/collectionDay.ts';
import { createDataRouter } from './server/dataApi.ts';
import { createPool } from './server/db.ts';
import { createFeedbackAlerts } from './server/feedbackAlerts.ts';
import { createRedirects } from './server/redirects.ts';
import { createWeatherAlertsRouter } from './server/weatherAlerts.ts';
import { isPagePath } from './src/lib/routes.ts';
import { safeHref, todayLine, verifiedPhone } from './src/utils/aiReplyChecks.ts';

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
              'Internal hash route from the knowledge packet only (e.g. #housing, #hhs, #mc311, #schedule, #business, #government-hub, #news-events, #alerts, #transit, #parks-rec, #voting, #services, #department/<id>).',
          },
          phone: { type: 'string', description: 'Direct county phone number if verified in the packet, else empty string.' },
        },
        required: ['label', 'href', 'phone'],
      },
    },
    suggestedMc311: {
      type: 'object',
      description:
        'Optional link to the page that shows how to contact MC311, for when the resident needs follow-up, a repair, complaint, inspection, or help not fully resolved here.',
      properties: {
        shouldOffer: { type: 'boolean' },
        topic: { type: 'string', description: 'Short matching MC311 topic label.' },
      },
      required: ['shouldOffer', 'topic'],
    },
  },
  required: ['reply', 'languageDetected', 'confidence', 'isEmergency', 'citations', 'suggestedMc311'],
};

const SYSTEM_INSTRUCTION = `You are the Montgomery County Maryland Resident Guide, a helpful, calm, strictly grounded public-service assistant.

STRICT RULES:
1. Answer ONLY using facts inside the <county_knowledge> packet supplied in the request. Do NOT invent deadlines, dollar amounts, fees, URLs, addresses, or phone numbers.
2. Reply in the EXACT same language the resident used in their latest message (English, Spanish, French, Chinese, Amharic, Korean, Vietnamese, Tagalog, or any other language they write in).
3. If the packet does not clearly answer the question, say honestly that you do not have that exact detail on hand, set confidence to "low", and direct the resident to MC311 (311 inside the county, 240-777-0311, TTY 301-251-4850) or offer the MC311 page (#mc311).
4. Keep answers concise, clear, and action-oriented (2 to 5 short sentences or clean bullet steps). Use plain language at roughly an 8th-grade reading level.
5. For immediate danger, medical emergencies, fire, crime in progress, or urgent mental health crisis, set isEmergency to true and tell them right away to call 911 (or Crisis Center 240-777-4000 / 988 for mental health support).
6. Only include internal hash routes (#housing, #hhs, #mc311, #schedule, #business, #government-hub, #news-events, #alerts, #transit, #parks-rec, #voting, #services, #department/<id>) that appear in the knowledge packet. Never fabricate external URLs.
7. Never ask for or echo back sensitive personal information (SSN, bank accounts, passwords, credit card numbers).
8. When the resident describes a service issue, repair, complaint, benefits case follow-up, or multi-step help request, set suggestedMc311.shouldOffer to true with a short English topic. The button opens a page with the right county link or phone number. This site cannot send requests to the county, so never say that a request was sent, started or filled in.
9. SNAP (food stamps, EBT) and Medicaid are different programs with different work rules, dates, ages and income limits. Never use one program's facts to answer about the other. If the resident names both programs, or asks about work rules, hours or losing benefits without naming a program, answer for each program separately under its own name. Never tell a resident that they are eligible, exempt, or safe from losing benefits: say what the rule is and that the state decides. For SNAP cases give Maryland DHS, 1-800-332-6347. For Medicaid cases give Maryland Health Connection, 1-855-642-8572.
10. Use today's date, given at the start of the request, to say whether something has started, ended or closed.`;

const SEARCH_RESPONSE_SCHEMA = {
  type: 'object',
  properties: {
    answer: {
      type: 'string',
      description:
        'Concise plain-language answer (2-4 short sentences) grounded strictly in the provided Montgomery County site content and catalog, written in the same language as the resident query.',
    },
    matchedIds: {
      type: 'array',
      description:
        'Ordered list of up to 8 exact IDs from <site_catalog> that best answer or match the resident query, ranked from most relevant to least relevant. Only include IDs present in <site_catalog>.',
      items: { type: 'string' },
    },
    followUpSuggestions: {
      type: 'array',
      description: 'Up to 3 short related search queries a resident might want to explore next.',
      items: { type: 'string' },
    },
    confidence: {
      type: 'string',
      enum: ['high', 'medium', 'low'],
      description: 'How completely the site content answers the resident search query.',
    },
    isEmergency: {
      type: 'boolean',
      description:
        'True only if the query describes immediate life-safety danger, fire, crime in progress, medical emergency, or mental health crisis.',
    },
    suggestedMc311: {
      type: 'object',
      description:
        'Offer a link to the page that shows how to contact MC311 when the resident wants to report a problem, request service, or when site content does not fully resolve their need.',
      properties: {
        shouldOffer: { type: 'boolean' },
        topic: { type: 'string', description: 'Short matching MC311 topic label.' },
      },
      required: ['shouldOffer', 'topic'],
    },
  },
  required: [
    'answer',
    'matchedIds',
    'followUpSuggestions',
    'confidence',
    'isEmergency',
    'suggestedMc311',
  ],
};

const SEARCH_SYSTEM_INSTRUCTION = `You are the Montgomery County Maryland AI Site Search engine.
Your job is to search the county portal's published content FIRST and return:
1. A direct, concise, plain-language answer grounded strictly in <county_knowledge> and <site_catalog>.
2. The exact ordered <site_catalog> IDs that best match the resident's intent (semantic matching included, e.g. "free kids bus" matches Transit/Ride On; "landlord raised my rent" matches Housing/Rent Stabilization).

STRICT RULES:
- Prioritize matching pages, services, hubs, documents, departments, schedules, news, and events from <site_catalog>.
- Never invent fees, deadlines, addresses, URLs, or phone numbers not found in the provided context.
- Only return IDs in matchedIds that appear verbatim in <site_catalog>. Return an empty array only if nothing on the site relates.
- Reply in the exact language used by the resident query.
- Keep the answer concise (2 to 4 clear sentences, ~8th-grade reading level).
- If the site content does not have the exact detail, say so plainly, set confidence to "low", and point them to MC311 (311 / 240-777-0311 / TTY 301-251-4850).
- If the query describes immediate danger, medical emergency, fire, active crime, or mental health crisis, set isEmergency to true and instruct them to call 911 (or Crisis Center 240-777-4000 / 988).
- SNAP (food stamps, EBT) and Medicaid are different programs with different work rules, dates, ages and income limits. Never use one program's facts to answer about the other. If the resident names both programs, or asks about work rules, hours or losing benefits without naming a program, answer for each program separately under its own name. Never tell a resident that they are eligible, exempt, or safe from losing benefits: say what the rule is and that the state decides. For SNAP cases give Maryland DHS, 1-800-332-6347. For Medicaid cases give Maryland Health Connection, 1-855-642-8572.
- Use today's date, given at the start of the request, to say whether something has started, ended or closed.`;

interface IncomingMessage {
  role: 'user' | 'assistant';
  content: string;
}

function getAiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.error('GEMINI_API_KEY is not set, so AI answers are off.');
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: { 'User-Agent': 'aistudio-build' },
      timeout: 20000,
    },
  });
}

function isTransientQuotaOrCapacityError(err: unknown): boolean {
  const msg = (err instanceof Error ? err.message : String(err)).toLowerCase();
  const status = (err as { status?: number })?.status;
  return (
    status === 429 ||
    status === 503 ||
    msg.includes('429') ||
    msg.includes('503') ||
    msg.includes('resource_exhausted') ||
    msg.includes('rate limit')
  );
}

async function createGroundedJsonInteraction(
  ai: GoogleGenAI,
  params: {
    input: string;
    systemInstruction: string;
    schema: Record<string, unknown>;
  },
) {
  const models: Array<{ model: string; thinkingLevel?: 'low' | 'minimal' }> = [
    { model: 'gemini-3.5-flash-lite' },
    { model: 'gemini-helium', thinkingLevel: 'low' },
  ];

  let lastErr: unknown = null;
  for (const candidate of models) {
    try {
      return await ai.interactions.create(
        {
          model: candidate.model,
          input: params.input,
          system_instruction: params.systemInstruction,
          ...(candidate.thinkingLevel
            ? { generation_config: { thinking_level: candidate.thinkingLevel } }
            : {}),
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: params.schema,
          },
          store: false,
        },
        { maxRetries: 0, timeout: 18000 },
      );
    } catch (err) {
      lastErr = err;
      if (!isTransientQuotaOrCapacityError(err)) {
        throw err;
      }
      console.warn(
        `Model ${candidate.model} temporarily unavailable (${err instanceof Error ? err.message : String(err)}), trying fallback...`,
      );
    }
  }
  throw lastErr;
}

function parseModelJson<T>(raw: string): T {
  const trimmed = raw
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  return JSON.parse(trimmed) as T;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '256kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    console.warn('DATABASE_URL is not set: the site will show built-in content and staff editing is off.');
  }
  const { projectId } = JSON.parse(fs.readFileSync('firebase-applet-config.json', 'utf8')) as {
    projectId: string;
  };
  const pool = databaseUrl ? createPool(databaseUrl) : null;
  app.use(
    '/api/data',
    createDataRouter({
      pool,
      verifyToken: createFirebaseVerifier(projectId),
      alerts: createFeedbackAlerts(process.env),
    }),
  );

  app.use('/api/collection-day', createCollectionDayRouter());
  app.use('/api/weather-alerts', createWeatherAlertsRouter());

  // AI search and the guide share one limit.
  const aiLimits = createAiLimits(process.env);

  app.post('/api/search', async (req, res) => {
    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'AI search is not available right now. Matching pages from the site are shown below.',
      });
      return;
    }

    const body = req.body as {
      query?: unknown;
      catalog?: unknown;
      knowledgeContext?: unknown;
    };

    const query = typeof body?.query === 'string' ? body.query.trim().slice(0, 400) : '';
    if (query.length < 2) {
      res.status(400).json({ error: 'Please enter at least 2 characters to search.' });
      return;
    }

    const rawCatalog = Array.isArray(body?.catalog) ? body.catalog.slice(0, 160) : [];
    const validCatalog = rawCatalog
      .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
      .map((item) => ({
        id: String(item.id || '').trim().slice(0, 80),
        type: String(item.type || '').trim().slice(0, 24),
        title: String(item.title || '').trim().slice(0, 140),
        summary: String(item.summary || '').trim().slice(0, 220),
        department: String(item.department || '').trim().slice(0, 80),
      }))
      .filter((item) => item.id.length > 0 && item.title.length > 0);

    const validIdSet = new Set(validCatalog.map((item) => item.id));
    const catalogLines = validCatalog
      .map(
        (item) =>
          `[${item.id}] (${item.type} · ${item.department}) ${item.title} — ${item.summary}`,
      )
      .join('\n');

    const knowledgeContext =
      typeof body?.knowledgeContext === 'string' ? body.knowledgeContext.slice(0, 28000) : '';

    const promptText = `${todayLine()}\n\n<site_catalog>\n${catalogLines}\n</site_catalog>\n\n<county_knowledge>\n${knowledgeContext}\n</county_knowledge>\n\nResident search query: "${query}"\n\nFind the best matching Montgomery County site items first from <site_catalog>, then write a concise, accurate answer grounded strictly in the provided content.`;

    const limitReached = aiLimits.take(req);
    if (limitReached) {
      res.status(429).json({
        error:
          limitReached === 'visitor'
            ? 'You have used AI search many times in the last hour. Try again later. Matching pages from the site are shown below.'
            : 'AI search has reached its limit for today. Matching pages from the site are shown below.',
      });
      return;
    }

    try {
      const interaction = await createGroundedJsonInteraction(ai, {
        input: promptText,
        systemInstruction: SEARCH_SYSTEM_INSTRUCTION,
        schema: SEARCH_RESPONSE_SCHEMA,
      });

      const raw = interaction.output_text?.trim() || '';
      if (!raw) {
        res.status(502).json({
          error: 'AI search returned an empty response. Direct site matches are still shown below.',
        });
        return;
      }

      const parsed = parseModelJson<{
        answer?: string;
        matchedIds?: unknown[];
        followUpSuggestions?: unknown[];
        confidence?: 'high' | 'medium' | 'low';
        isEmergency?: boolean;
        suggestedMc311?: {
          shouldOffer?: boolean;
          topic?: string;
        };
      }>(raw);

      const matchedIds = Array.isArray(parsed.matchedIds)
        ? Array.from(
            new Set(
              parsed.matchedIds
                .map((id) => String(id || '').trim())
                .filter((id) => validIdSet.has(id)),
            ),
          ).slice(0, 8)
        : [];

      const followUpSuggestions = Array.isArray(parsed.followUpSuggestions)
        ? parsed.followUpSuggestions
            .map((s) => String(s || '').trim().slice(0, 80))
            .filter((s) => s.length >= 2)
            .slice(0, 3)
        : [];

      res.json({
        answer: String(parsed.answer || '').trim(),
        matchedIds,
        followUpSuggestions,
        confidence:
          parsed.confidence === 'high' ||
          parsed.confidence === 'medium' ||
          parsed.confidence === 'low'
            ? parsed.confidence
            : 'low',
        isEmergency: Boolean(parsed.isEmergency),
        suggestedMc311: {
          shouldOffer: Boolean(parsed.suggestedMc311?.shouldOffer),
          topic: String(parsed.suggestedMc311?.topic || '').slice(0, 120),
        },
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error('AI search endpoint error:', msg);
      if (msg.includes('429') || msg.toLowerCase().includes('resource_exhausted')) {
        res.status(429).json({
          error:
            'AI search is temporarily at quota. Direct matching pages from the site are shown below.',
        });
        return;
      }
      if (msg.includes('403') || msg.includes('PERMISSION_DENIED') || msg.includes('API_KEY_INVALID')) {
        res.status(502).json({
          error: 'AI search is not available right now. Matching pages from the site are shown below.',
        });
        return;
      }
      res.status(502).json({
        error: 'Could not reach AI search right now. Direct matching pages from the site are shown below.',
      });
    }
  });

  app.post('/api/assistant', async (req, res) => {
    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'The guide is not available right now. Call 311 or 240-777-0311.',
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

    const promptText = `${todayLine()}\n\n<county_knowledge>\n${knowledgeContext}\n</county_knowledge>\n\nConversation so far:\n${transcriptText}\n\nRespond to the resident's latest message using strictly the <county_knowledge> packet above.`;

    const limitReached = aiLimits.take(req);
    if (limitReached) {
      res.status(429).json({
        error:
          limitReached === 'visitor'
            ? 'You have asked many questions in the last hour. Try again later, or call 311 or 240-777-0311. In an emergency, call 911.'
            : 'The guide has reached its limit for today. Call 311 or 240-777-0311. In an emergency, call 911.',
      });
      return;
    }

    try {
      const interaction = await createGroundedJsonInteraction(ai, {
        input: promptText,
        systemInstruction: SYSTEM_INSTRUCTION,
        schema: RESPONSE_SCHEMA,
      });

      const raw = interaction.output_text?.trim() || '';
      if (!raw) {
        res.status(502).json({
          error: 'The guide returned an empty response. Please try rephrasing your question.',
        });
        return;
      }

      const parsed = parseModelJson<{
        reply?: string;
        languageDetected?: string;
        confidence?: 'high' | 'medium' | 'low';
        isEmergency?: boolean;
        citations?: { label?: string; href?: string; phone?: string }[];
        suggestedMc311?: {
          shouldOffer?: boolean;
          topic?: string;
        };
      }>(raw);

      res.json({
        reply: String(parsed.reply || '').trim(),
        languageDetected: String(parsed.languageDetected || 'English'),
        confidence:
          parsed.confidence === 'high' || parsed.confidence === 'medium' || parsed.confidence === 'low'
            ? parsed.confidence
            : 'low',
        isEmergency: Boolean(parsed.isEmergency),
        citations: Array.isArray(parsed.citations)
          ? parsed.citations.slice(0, 4).map((c) => ({
              label: String(c.label || 'Montgomery County').slice(0, 120),
              href: safeHref(String(c.href || '')),
              phone: verifiedPhone(String(c.phone || '').slice(0, 40), SYSTEM_INSTRUCTION + knowledgeContext),
            }))
          : [],
        suggestedMc311: {
          shouldOffer: Boolean(parsed.suggestedMc311?.shouldOffer),
          topic: String(parsed.suggestedMc311?.topic || '').slice(0, 120),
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
          error: 'The guide is not available right now. Call 311 or 240-777-0311.',
        });
        return;
      }
      res.status(502).json({
        error: 'Could not reach the county guide right now. Please try again or use MC311.',
      });
    }
  });

  app.use(createRedirects(pool));

  if (!isProduction) {
    const viteReady = import('vite').then(({ createServer: createViteServer }) =>
      createViteServer({
        server: {
          middlewareMode: true,
          allowedHosts: true,
          hmr: process.env.DISABLE_HMR !== 'true',
        },
        appType: 'spa',
      }),
    );

    viteReady.catch((err) => {
      console.error('Failed to initialize Vite middleware:', err);
    });

    app.use((req, res, next) => {
      viteReady
        .then((vite) => vite.middlewares(req, res, next))
        .catch((err) => next(err));
    });
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get(/.*/, (req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        // The app shows its "page not found" message; the status tells search engines.
        if (res.locals.gone) res.status(410);
        else if (!isPagePath(req.path)) res.status(404);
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

startServer().catch((err) => {
  console.error('Fatal error starting Montgomery County portal server:', err);
  process.exit(1);
});
