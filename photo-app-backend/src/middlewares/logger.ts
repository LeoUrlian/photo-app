import type { Response, NextFunction } from 'express';
import type { AuthRequest } from '../types';
import db from '../database/connection';
import { v4 as uuid } from 'uuid';

function maskIp(ip: string): string {
  const v4 = ip.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.\d{1,3}$/);
  if (v4) return `${v4[1]}.${v4[2]}.${v4[3]}.xxx`;

  const v6 = ip.match(/^((?:[0-9a-f]{0,4}:){5})[0-9a-f]{0,4}:[0-9a-f]{0,4}$/i);
  if (v6) return `${v6[1]}xxxx:xxxx`;

  return ip.replace(/[^.:]/g, 'x');
}

function sanitizeBody(body: Record<string, unknown>): Record<string, unknown> {
  const sensitive = ['password', 'senha', 'token', 'secret', 'pass', 'pwd'];
  const clean: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(body)) {
    clean[key] = sensitive.some((s) => key.toLowerCase().includes(s))
      ? '[REDACTED]'
      : value;
  }
  return clean;
}

function resolveEvent(
  method: string,
  route: string,
  status: number,
  body: Record<string, unknown>,
): string {
  if (route.includes('/auth/login')) {
    if (status === 200)
      return `Login com sucesso (${String(body.email ?? 'unknown')})`;
    if (status === 401) {
      const msg = String(body.email ?? '');
      return `Falha no login — ${msg}`;
    }
  }
  if (route.includes('/photos/upload') && status === 201)
    return 'Foto enviada com sucesso';
  if (route.includes('/admin/photos'))
    return `Admin: listagem de fotos (${status})`;
  if (route.includes('/admin/logs'))
    return `Admin: acesso aos logs (${status})`;
  return `${method} ${route} → ${status}`;
}

let insertLog: import('better-sqlite3').Statement | null = null;
function getInsertLog() {
  if (!insertLog) {
    insertLog = db.prepare(`
      INSERT INTO logs (id, ip, route, method, body, status, event, user_id)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
  }
  return insertLog;
}

export function requestLogger(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): void {
  const rawIp =
    (req.headers['x-forwarded-for'] as string | undefined)
      ?.split(',')[0]
      ?.trim() ??
    req.socket.remoteAddress ??
    '0.0.0.0';

  const ip = maskIp(rawIp);
  const route = req.path;
  const method = req.method;
  const bodyRaw = (req.body ?? {}) as Record<string, unknown>;
  const body = sanitizeBody(bodyRaw);

  res.on('finish', () => {
    const status = res.statusCode;
    const event = resolveEvent(method, route, status, bodyRaw);
    const userId = req.user?.sub ?? null;

    try {
      getInsertLog()?.run(
        uuid(),
        ip,
        route,
        method,
        JSON.stringify(body),
        status,
        event,
        userId,
      );
    } catch (err) {
      console.error('Erro ao registrar log:', err);
    }
  });

  next();
}
