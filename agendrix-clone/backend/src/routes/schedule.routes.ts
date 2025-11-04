import { Router } from 'express';
import {
  getSchedules,
  getScheduleById,
  createSchedule,
  updateSchedule,
  deleteSchedule,
  publishSchedule,
  getMySchedule,
} from '../controllers/schedule.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';

const router = Router();

router.get('/', authenticate, getSchedules);
router.get('/my-schedule', authenticate, getMySchedule);
router.get('/:id', authenticate, getScheduleById);
router.post('/', authenticate, authorize('ADMIN', 'MANAGER'), createSchedule);
router.put('/:id', authenticate, authorize('ADMIN', 'MANAGER'), updateSchedule);
router.delete('/:id', authenticate, authorize('ADMIN', 'MANAGER'), deleteSchedule);
router.post('/:id/publish', authenticate, authorize('ADMIN', 'MANAGER'), publishSchedule);

export default router;
