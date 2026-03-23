import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import { migrate } from './database/migrate';

import authRoutes from './routes/auth';
import photoRoutes from './routes/photos';
import adminRoutes from './routes/admin';

import { requestLogger } from './middlewares/logger';

migrate();

const app = express();
const PORT = parseInt(process.env.PORT ?? '3000');
const FRONTEND_URL = process.env.FRONTEND_URL ?? 'http://localhost:5173';

app.use(
  cors({
    origin: [FRONTEND_URL, 'http://localhost:5173', 'http://localhost:4173'],
    credentials: true,
  }),
);

app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ extended: true }));

app.use(
  '/uploads',
  express.static(
    path.resolve(process.cwd(), process.env.UPLOAD_DIR ?? 'uploads'),
  ),
);

app.use(requestLogger);

app.use('/api/auth', authRoutes);
app.use('/api/photos', photoRoutes);
app.use('/api/admin', adminRoutes);

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use((_req, res) => {
  res.status(404).json({ message: 'Rota não encontrada.' });
});

app.use(
  (
    err: Error,
    _req: express.Request,
    res: express.Response,
    _next: express.NextFunction,
  ) => {
    console.error('❌ Erro não tratado:', err.message);
    res
      .status(500)
      .json({ message: err.message || 'Erro interno do servidor.' });
  },
);

app.listen(PORT, () => {
  console.log(`🚀 Servidor rodando em http://localhost:${PORT}`);
  console.log(
    `📁 Uploads em: ${path.resolve(process.cwd(), process.env.UPLOAD_DIR ?? 'uploads')}`,
  );
});
