import { Router } from 'express';
import {
  listPhotos,
  listLogs,
  downloadLogs,
} from '../controllers/adminController';
import { authenticate, requireRole } from '../middlewares/auth';

const router = Router();

router.use(authenticate, requireRole('admin'));

router.get('/photos', listPhotos);
router.get('/logs', listLogs);
router.get('/logs/download', downloadLogs);

export default router;
