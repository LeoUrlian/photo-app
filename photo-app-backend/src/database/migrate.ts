import db from './connection';
import bcrypt from 'bcryptjs';
import { v4 as uuid } from 'uuid';

export function migrate() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id          TEXT PRIMARY KEY,
      name        TEXT NOT NULL,
      email       TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role        TEXT NOT NULL CHECK(role IN ('admin', 'promotor')),
      created_at  TEXT NOT NULL DEFAULT (datetime('now'))
    )
  `);

  db.exec(`
    CREATE TABLE IF NOT EXISTS photos (
      id            TEXT PRIMARY KEY,
      filename      TEXT NOT NULL,
      url           TEXT NOT NULL,
      thumbnail_url TEXT NOT NULL,
      qr_url        TEXT NOT NULL,
      uploaded_by   TEXT NOT NULL REFERENCES users(id),
      created_at    TEXT NOT NULL DEFAULT (datetime('now'))
    )
  `);

  db.exec(`
    CREATE TABLE IF NOT EXISTS logs (
      id         TEXT PRIMARY KEY,
      ip         TEXT NOT NULL,
      route      TEXT NOT NULL,
      method     TEXT NOT NULL,
      body       TEXT NOT NULL DEFAULT '{}',
      status     INTEGER NOT NULL,
      event      TEXT NOT NULL,
      user_id    TEXT REFERENCES users(id),
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    )
  `);

  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_photos_created_at ON photos(created_at);
    CREATE INDEX IF NOT EXISTS idx_logs_created_at   ON logs(created_at);
    CREATE INDEX IF NOT EXISTS idx_logs_user_id      ON logs(user_id);
  `);

  const adminExists = db
    .prepare('SELECT id FROM users WHERE email = ?')
    .get('admin@nexlab.com');
  if (!adminExists) {
    const insert = db.prepare(`
      INSERT INTO users (id, name, email, password_hash, role)
      VALUES (?, ?, ?, ?, ?)
    `);

    insert.run(
      uuid(),
      'Admin NEX',
      'admin@nexlab.com',
      bcrypt.hashSync('123456', 10),
      'admin',
    );
    insert.run(
      uuid(),
      'Promotor NEX',
      'promotor@nexlab.com',
      bcrypt.hashSync('123456', 10),
      'promotor',
    );

    console.log('✅ Usuários padrão criados:');
    console.log('   admin@nexlab.com / 123456');
    console.log('   promotor@nexlab.com / 123456');
  }

  console.log('✅ Banco de dados pronto:', db.name);
}

if (require.main === module) {
  migrate();
}
