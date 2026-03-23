export type UserRole = 'admin' | 'promotor';

export interface User {
  id: string;
  name: string;
  email: string;
  password_hash: string;
  role: UserRole;
  created_at: string;
}

export interface JwtPayload {
  sub: string;
  role: UserRole;
  email: string;
}

export interface Photo {
  id: string;
  filename: string;
  url: string;
  thumbnail_url: string;
  qr_url: string;
  created_at: string;
  uploaded_by: string;
}

export interface LogEntry {
  id: string;
  ip: string;
  route: string;
  method: string;
  body: string;
  status: number;
  event: string;
  user_id: string | null;
  created_at: string;
}

import type { Request } from 'express';

export interface AuthRequest extends Request {
  user?: JwtPayload;
}
