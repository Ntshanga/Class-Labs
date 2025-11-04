import { Router } from 'express';
import {
  getRequests,
  getRequestById,
  createRequest,
  updateRequestStatus,
  deleteRequest,
} from '../controllers/request.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';

const router = Router();

router.get('/', authenticate, getRequests);
router.get('/:id', authenticate, getRequestById);
router.post('/', authenticate, createRequest);
router.put('/:id/status', authenticate, authorize('ADMIN', 'MANAGER'), updateRequestStatus);
router.delete('/:id', authenticate, deleteRequest);

export default router;
