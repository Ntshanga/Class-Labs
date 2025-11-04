import { Router } from 'express';
import {
  clockIn,
  clockOut,
  getClockStatus,
  getClockEntries,
  approveClockEntry,
} from '../controllers/clock.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';

const router = Router();

router.post('/in', authenticate, clockIn);
router.post('/out', authenticate, clockOut);
router.get('/status', authenticate, getClockStatus);
router.get('/entries', authenticate, getClockEntries);
router.post('/entries/:id/approve', authenticate, authorize('ADMIN', 'MANAGER'), approveClockEntry);

export default router;
