import type { Config } from '@netlify/functions';
import { handleAI } from '../../server/ai';

export default async (request: Request) => handleAI(request, {
  GEMINI_API_KEY: process.env.GEMINI_API_KEY,
  GEMINI_MODEL: process.env.GEMINI_MODEL,
});

export const config: Config = {
  path: '/api/ai',
  rateLimit: { windowLimit: 5, windowSize: 60, aggregateBy: ['ip', 'domain'] },
};
