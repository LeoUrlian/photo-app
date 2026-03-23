import type { User, Photo, LogEntry } from '@/types';

export const MOCK_USERS: Record<
  string,
  { password: string; user: User; token: string }
> = {
  'admin@nexlab.com': {
    password: '123456',
    token: 'mock-token-admin',
    user: {
      id: '1',
      name: 'Admin NEX',
      email: 'admin@nexlab.com',
      role: 'admin',
    },
  },
  'promotor@nexlab.com': {
    password: '123456',
    token: 'mock-token-promotor',
    user: {
      id: '2',
      name: 'Promotor NEX',
      email: 'promotor@nexlab.com',
      role: 'promotor',
    },
  },
};

export const MOCK_PHOTOS: Photo[] = Array.from({ length: 23 }, (_, i) => ({
  id: `photo-${i + 1}`,
  url: `https://picsum.photos/seed/${i + 1}/400/711`,
  thumbnailUrl: `https://picsum.photos/seed/${i + 1}/200/355`,
  qrUrl: `${window.location.origin}/download/photo-${i + 1}`,
  createdAt: new Date(Date.now() - i * 3_600_000).toISOString(),
}));

export const MOCK_LOGS: LogEntry[] = [
  {
    id: '1',
    ip: '192.168.1.xxx',
    route: '/api/auth/login',
    method: 'POST',
    status: 200,
    event: 'Login com sucesso (admin)',
    createdAt: new Date().toISOString(),
  },
  {
    id: '2',
    ip: '192.168.1.xxx',
    route: '/api/auth/login',
    method: 'POST',
    status: 401,
    event: 'Senha incorreta (promotor@nexlab.com)',
    createdAt: new Date(Date.now() - 600_000).toISOString(),
  },
  {
    id: '3',
    ip: '10.0.0.xxx',
    route: '/api/auth/login',
    method: 'POST',
    status: 401,
    event: 'Email não encontrado (teste@test.com)',
    createdAt: new Date(Date.now() - 1_200_000).toISOString(),
  },
  {
    id: '4',
    ip: '192.168.1.xxx',
    route: '/api/photos/upload',
    method: 'POST',
    status: 201,
    event: 'Foto enviada com sucesso',
    createdAt: new Date(Date.now() - 1_800_000).toISOString(),
  },
  {
    id: '5',
    ip: '10.0.0.xxx',
    route: '/api/auth/login',
    method: 'POST',
    status: 200,
    event: 'Login com sucesso (promotor)',
    createdAt: new Date(Date.now() - 2_400_000).toISOString(),
  },
];
