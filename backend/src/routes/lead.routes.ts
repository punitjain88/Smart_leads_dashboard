import { Router } from 'express';
import {
  createLead,
  getLeads,
  getLeadById,
  updateLead,
  deleteLead,
  exportLeadsCsv,
} from '../controllers/lead.controller';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/errorHandler';
import {
  createLeadValidation,
  updateLeadValidation,
  leadIdValidation,
  leadQueryValidation,
} from '../validators/auth.validator';

const router = Router();

router.use(authenticate);

router.get('/', validate(leadQueryValidation), getLeads);
router.get('/export/csv', validate(leadQueryValidation), exportLeadsCsv);
router.get('/:id', validate(leadIdValidation), getLeadById);
router.post('/', validate(createLeadValidation), createLead);
router.put('/:id', validate(updateLeadValidation), updateLead);
router.delete('/:id', validate(leadIdValidation), deleteLead);

export default router;
