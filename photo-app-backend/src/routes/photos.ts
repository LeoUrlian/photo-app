import { RequestHandler, Router } from 'express';
import { uploadPhoto, downloadPhoto } from '../controllers/photoController';
import { authenticate } from '../middlewares/auth';
import { upload } from '../middlewares/upload';

const router = Router();

router.post(
  '/upload',
  authenticate,
  upload.single('photo') as unknown as RequestHandler,
  uploadPhoto,
);

router.get('/:id/download', downloadPhoto);

export default router;
