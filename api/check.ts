/**
 * POST /api/check  {spec: CheckSpec}  → CheckResult
 * One pre-order check per request, so the checkout can show each result as it lands. The PennyHound key lives in
 * the server environment (PENNYHOUND_API_KEY, PENNYHOUND_GATEWAY) and never reaches the browser.
 */
import type { IncomingMessage, ServerResponse } from 'node:http';
import { envFrom, runCheck, type CheckSpec } from '../src/lib/checks';

async function body(req: IncomingMessage & { body?: unknown }): Promise<any> {
  if (req.body && typeof req.body === 'object') return req.body;
  const chunks: Buffer[] = [];
  for await (const c of req) chunks.push(c as Buffer);
  return JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}');
}

export default async function handler(req: IncomingMessage & { body?: unknown }, res: ServerResponse) {
  const send = (status: number, obj: unknown) => {
    res.statusCode = status;
    res.setHeader('content-type', 'application/json');
    res.end(JSON.stringify(obj));
  };
  if (req.method !== 'POST') return send(405, { error: 'POST only' });
  const env = envFrom(process.env);
  if (!env) return send(503, { error: 'Order checks are not configured on this server.' });
  try {
    const { spec } = (await body(req)) as { spec: CheckSpec };
    if (!spec || !['fx', 'cert', 'duty'].includes(spec.kind)) return send(400, { error: 'unknown check' });
    send(200, await runCheck(spec, env));
  } catch (e: any) {
    send(400, { error: String(e?.message ?? e) });
  }
}
