import { loadEnv, type Plugin, type ViteDevServer } from 'vite';
import { handleAI } from './ai';
import { webRequest, sendResponse } from './http';

function attachAI(server: ViteDevServer) {
  const env = loadEnv(server.config.mode, server.config.envDir, '');
  server.middlewares.use(async (incoming, outgoing, next) => {
    if (incoming.url?.split('?')[0] !== '/api/ai') return next();
    try { await sendResponse(await handleAI(webRequest(incoming), env), outgoing); }
    catch { await sendResponse(Response.json({ error: 'The request could not be completed. Try again.' }, { status: 500 }), outgoing); }
  });
}

// A server-only middleware makes .env work with the ordinary Astro dev command.
export function aiDevPlugin(): Plugin {
  return {
    name: 'fieldwork-gemini',
    configureServer: attachAI,
  };
}
