import type { Response } from 'express';
import type { AuthRequest } from '../types';
import path from 'path';
import sharp from 'sharp';
import { v4 as uuid } from 'uuid';
import db from '../database/connection';
import { UPLOAD_DIR } from '../middlewares/upload';

const BASE_URL = process.env.BASE_URL ?? 'http://localhost:3000';

export async function uploadPhoto(
  req: AuthRequest,
  res: Response,
): Promise<void> {
  if (!req.file) {
    res.status(400).json({ message: 'Nenhuma foto enviada.' });
    return;
  }

  const photoId = uuid();
  const originalFilename = req.file.filename;
  const thumbnailFilename = `thumb_${originalFilename}`;
  const thumbnailPath = path.join(UPLOAD_DIR, thumbnailFilename);

  await sharp(req.file.path)
    .resize(400, 711, { fit: 'cover', position: 'center' })
    .jpeg({ quality: 80 })
    .toFile(thumbnailPath);

  const url = `${BASE_URL}/uploads/${originalFilename}`;
  const thumbnailUrl = `${BASE_URL}/uploads/${thumbnailFilename}`;
  const downloadUrl = `${BASE_URL}/api/photos/${photoId}/download`;

  db.prepare(
    `
    INSERT INTO photos (id, filename, url, thumbnail_url, qr_url, uploaded_by)
    VALUES (?, ?, ?, ?, ?, ?)
  `,
  ).run(
    photoId,
    originalFilename,
    url,
    thumbnailUrl,
    downloadUrl,
    req.user!.sub,
  );

  res.status(201).json({
    id: photoId,
    url,
    thumbnailUrl,
    qrCode: downloadUrl,
  });
}

export function downloadPhoto(req: AuthRequest, res: Response): void {
  const { id } = req.params;

  const photo = db.prepare('SELECT * FROM photos WHERE id = ?').get(id) as
    | { filename: string }
    | undefined;

  if (!photo) {
    res.status(404).json({ message: 'Foto não encontrada.' });
    return;
  }

  const filePath = path.join(UPLOAD_DIR, photo.filename);
  res.download(filePath, `photo_${id}.jpg`);
}
