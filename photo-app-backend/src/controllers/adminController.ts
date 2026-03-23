import type { Response } from 'express';
import type { AuthRequest } from '../types';
import db from '../database/connection';

export function listPhotos(req: AuthRequest, res: Response): void {
  const page = Math.max(1, parseInt(String(req.query.page ?? '1')));
  const limit = Math.min(
    50,
    Math.max(1, parseInt(String(req.query.limit ?? '10'))),
  );
  const offset = (page - 1) * limit;

  const { dateFrom, dateTo, timeFrom, timeTo } = req.query as Record<
    string,
    string
  >;

  const conditions: string[] = [];
  const params: unknown[] = [];

  if (dateFrom) {
    conditions.push('date(created_at) >= date(?)');
    params.push(dateFrom);
  }
  if (dateTo) {
    conditions.push('date(created_at) <= date(?)');
    params.push(dateTo);
  }
  if (timeFrom) {
    conditions.push('time(created_at) >= time(?)');
    params.push(timeFrom);
  }
  if (timeTo) {
    conditions.push('time(created_at) <= time(?)');
    params.push(timeTo);
  }

  const where =
    conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

  const total = (
    db.prepare('SELECT COUNT(*) as count FROM photos').get() as {
      count: number;
    }
  ).count;
  const totalFiltered = (
    db
      .prepare(`SELECT COUNT(*) as count FROM photos ${where}`)
      .get(...params) as { count: number }
  ).count;

  const photos = db
    .prepare(
      `
    SELECT id, url, thumbnail_url as thumbnailUrl, qr_url as qrUrl, created_at as createdAt
    FROM photos
    ${where}
    ORDER BY created_at DESC
    LIMIT ? OFFSET ?
  `,
    )
    .all(...params, limit, offset);

  res.json({ photos, total, totalFiltered });
}

export function listLogs(req: AuthRequest, res: Response): void {
  const page = Math.max(1, parseInt(String(req.query.page ?? '1')));
  const limit = Math.min(
    100,
    Math.max(1, parseInt(String(req.query.limit ?? '10'))),
  );
  const offset = (page - 1) * limit;

  const total = (
    db.prepare('SELECT COUNT(*) as count FROM logs').get() as { count: number }
  ).count;

  const logs = db
    .prepare(
      `
    SELECT
      id, ip, route, method, status, event,
      created_at as createdAt
    FROM logs
    ORDER BY created_at DESC
    LIMIT ? OFFSET ?
  `,
    )
    .all(limit, offset);

  res.json({ logs, total });
}

export function downloadLogs(_req: AuthRequest, res: Response): void {
  const logs = db
    .prepare(
      `
    SELECT id, ip, route, method, body, status, event, user_id, created_at
    FROM logs
    ORDER BY created_at DESC
  `,
    )
    .all() as Array<{
    id: string;
    ip: string;
    route: string;
    method: string;
    body: string;
    status: number;
    event: string;
    user_id: string | null;
    created_at: string;
  }>;

  const header = 'id,ip,route,method,status,event,user_id,created_at\n';
  const rows = logs
    .map((l) =>
      [
        l.id,
        l.ip,
        l.route,
        l.method,
        l.status,
        `"${l.event}"`,
        l.user_id ?? '',
        l.created_at,
      ].join(','),
    )
    .join('\n');

  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader(
    'Content-Disposition',
    `attachment; filename="logs_${Date.now()}.csv"`,
  );
  res.send(header + rows);
}
