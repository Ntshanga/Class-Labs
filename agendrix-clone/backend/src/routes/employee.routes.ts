import { Router } from 'express';
import {
  getEmployees,
  getEmployeeById,
  updateEmployee,
  deleteEmployee,
  getEmployeeAvailability,
  updateEmployeeAvailability,
} from '../controllers/employee.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';

const router = Router();

router.get('/', authenticate, getEmployees);
router.get('/:id', authenticate, getEmployeeById);
router.put('/:id', authenticate, authorize('ADMIN', 'MANAGER'), updateEmployee);
router.delete('/:id', authenticate, authorize('ADMIN'), deleteEmployee);
router.get('/:id/availability', authenticate, getEmployeeAvailability);
router.put('/:id/availability', authenticate, updateEmployeeAvailability);

export default router;
