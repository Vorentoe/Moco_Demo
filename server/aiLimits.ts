import type { Request } from 'express';
import { visitorAddress } from './visitor.ts';

const HOUR_MS = 60 * 60_000;
const DEFAULT_PER_VISITOR = 30;
const DEFAULT_PER_DAY = 500;

/** Which limit was reached, or null when the question may go ahead. */
export type AiLimitReached = 'visitor' | 'day' | null;

export interface AiLimits {
  /** Counts one question. Call it right before asking the AI service. */
  take(req: Request): AiLimitReached;
}

/** A whole number from the settings. 0 is allowed and turns AI answers off. */
function limitFrom(value: string | undefined, fallback: number): number {
  const text = value?.trim() ?? '';
  return /^\d+$/.test(text) ? Number(text) : fallback;
}

const countyDay = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York' });

/**
 * Limits how often the AI service is used: per visitor each hour, so one person cannot
 * use it all, and per day for the whole site, so the cost has a ceiling.
 * Counts live in memory only. They start again when the server restarts, and visitor
 * addresses are never stored.
 */
export function createAiLimits(
  env: Record<string, string | undefined>,
  now: () => number = Date.now,
): AiLimits {
  const perVisitor = limitFrom(env.AI_VISITOR_LIMIT_PER_HOUR, DEFAULT_PER_VISITOR);
  const perDay = limitFrom(env.AI_DAILY_LIMIT, DEFAULT_PER_DAY);
  const recent = new Map<string, number[]>();
  let day = '';
  let usedToday = 0;
  let warned = false;

  return {
    take(req) {
      const time = now();
      const today = countyDay.format(time);
      if (today !== day) {
        day = today;
        usedToday = 0;
        warned = false;
      }
      if (usedToday >= perDay) {
        if (!warned) console.warn(`AI answers are off until tomorrow: the daily limit of ${perDay} was reached.`);
        warned = true;
        return 'day';
      }

      for (const [key, times] of recent) {
        if (time - times[times.length - 1] >= HOUR_MS) recent.delete(key);
      }
      const visitor = visitorAddress(req);
      const times = (recent.get(visitor) ?? []).filter((t) => time - t < HOUR_MS);
      if (times.length >= perVisitor) return 'visitor';
      times.push(time);
      recent.set(visitor, times);
      usedToday++;
      return null;
    },
  };
}
