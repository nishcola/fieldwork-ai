import type { IncomingMessage, ServerResponse } from 'node:http';
import { Readable } from 'node:stream';

export function webRequest(incoming: IncomingMessage): Request {
  const headers = new Headers();
  for (const [name, value] of Object.entries(incoming.headers)) {
    if (Array.isArray(value)) value.forEach(item => headers.append(name, item));
    else if (value !== undefined) headers.set(name, value);
  }
  const method = incoming.method || 'GET';
  const protocol = incoming.headers['x-forwarded-proto']?.toString().split(',')[0].trim() === 'https' ? 'https' : 'http';
  return new Request(new URL(incoming.url || '/', `${protocol}://${incoming.headers.host || 'localhost'}`), {
    method, headers,
    ...(!['GET', 'HEAD'].includes(method) ? { body: Readable.toWeb(incoming) as ReadableStream<Uint8Array>, duplex: 'half' } : {}),
  } as RequestInit);
}

export async function sendResponse(response: Response, outgoing: ServerResponse) {
  outgoing.writeHead(response.status, Object.fromEntries(response.headers));
  outgoing.end(Buffer.from(await response.arrayBuffer()));
}
