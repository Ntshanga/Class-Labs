import { Router } from 'express';
import {
  getShifts,
  createShift,
  updateShift,
  deleteShift,
  claimOpenShift,
} from '../controllers/shift.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';

const router = Router();

router.get('/', authenticate, getShifts);
router.post('/', authenticate, authorize('ADMIN', 'MANAGER'), createShift);
router.put('/:id', authenticate, authorize('ADMIN', 'MANAGER'), updateShift);
router.delete('/:id', authenticate, authorize('ADMIN', 'MANAGER'), deleteShift);
router.post('/:id/claim', authenticate, claimOpenShift);

export default router;
