import MockAdapter from 'axios-mock-adapter';
import type { AxiosInstance } from 'axios';
import { MOCK_LOGS, MOCK_PHOTOS, MOCK_USERS } from './mockData';

const DELAY = 600;

export function installMockInterceptor(api: AxiosInstance) {
  const mock = new MockAdapter(api, { delayResponse: DELAY });

  mock.onPost('/auth/login').reply((config) => {
    const { email, password } = JSON.parse(config.data as string) as {
      email: string;
      password: string;
    };

    const entry = MOCK_USERS[email];
    if (!entry) return [401, { message: 'Email não encontrado.' }];
    if (entry.password !== password)
      return [401, { message: 'Senha incorreta.' }];

    return [200, { token: entry.token, user: entry.user }];
  });

  mock.onPost('/photos/upload').reply(() => {
    const id = `photo-mock-${Date.now()}`;
    return [
      201,
      {
        id,
        url: `https://picsum.photos/seed/${Date.now()}/400/711`,
        qrCode: `${window.location.origin}/download/${id}`,
      },
    ];
  });

  mock.onGet('/admin/photos').reply((config) => {
    const page = parseInt(String(config.params?.page ?? 1));
    const limit = parseInt(String(config.params?.limit ?? 10));
    const start = (page - 1) * limit;
    const paginated = MOCK_PHOTOS.slice(start, start + limit);

    return [
      200,
      {
        photos: paginated,
        total: MOCK_PHOTOS.length,
        totalFiltered: MOCK_PHOTOS.length,
      },
    ];
  });

  mock.onGet('/admin/logs/download').reply(() => {
    const csv = [
      'Data/Hora,IP,Rota,Método,Status,Evento',
      ...MOCK_LOGS.map(
        (l) =>
          `${l.createdAt},${l.ip},${l.route},${l.method},${l.status},"${l.event}"`,
      ),
    ].join('\n');

    return [200, new Blob([csv], { type: 'text/csv' })];
  });

  mock.onGet('/admin/logs').reply(200, { logs: MOCK_LOGS });
}
