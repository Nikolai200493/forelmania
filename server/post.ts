import type { IncomingMessage, ServerResponse } from 'node:http';
import type { ZodType } from 'zod';

function respond(res: ServerResponse, status: number, body: object) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(body));
}

async function readBody(req: IncomingMessage & { body?: unknown }) {
  // Vercel parses JSON automatically. Vite provides the raw request stream.
  if (req.body !== undefined) return req.body;
  let size = 0;
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    size += chunk.length;
    if (size > 32 * 1024) throw new Error('Body too large');
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}

export function post<T>(schema: ZodType<T>, submit: (data: T) => Promise<object>) {
  return async (req: IncomingMessage, res: ServerResponse) => {
    if (req.method !== 'POST') {
      res.setHeader('Allow', 'POST');
      return respond(res, 405, { error: 'Требуется метод POST' });
    }
    if (req.headers['content-type']?.split(';')[0].trim().toLowerCase() !== 'application/json') {
      return respond(res, 415, { error: 'Ожидается JSON' });
    }

    let body: unknown;
    try {
      body = await readBody(req);
    } catch {
      return respond(res, 400, { error: 'Некорректный JSON' });
    }
    const result = schema.safeParse(body);
    if (!result.success) {
      const issue = result.error.issues[0];
      const error = issue.code === 'custom' ? issue.message : 'Проверьте данные формы';
      return respond(res, 400, { error });
    }

    try {
      const receipt = await submit(result.data);
      return respond(res, 200, { success: true, ...receipt });
    } catch {
      return respond(res, 503, { error: 'Не удалось отправить заявку. Попробуйте позже или позвоните нам.' });
    }
  };
}
