import { Router } from 'express';
import {
  getAttendanceReport,
  getLaborCostReport,
  getScheduleCoverageReport,
  getTimeOffReport,
} from '../controllers/report.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';

const router = Router();

router.get('/attendance', authenticate, authorize('ADMIN', 'MANAGER'), getAttendanceReport);
router.get('/labor-cost', authenticate, authorize('ADMIN', 'MANAGER'), getLaborCostReport);
router.get('/schedule-coverage', authenticate, authorize('ADMIN', 'MANAGER'), getScheduleCoverageReport);
router.get('/time-off', authenticate, authorize('ADMIN', 'MANAGER'), getTimeOffReport);

export default router;
