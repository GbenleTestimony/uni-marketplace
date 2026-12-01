import { Router } from 'express';
import {
  myInterests,
  receivedInterests,
  withdrawInterest,
} from '../controllers/interestController.js';
import { validate } from '../middleware/validate.js';
import { requireAuth } from '../middleware/auth.js';
import { idParam } from '../validators/common.js';

const router = Router();

router.get('/mine', requireAuth, myInterests);
router.get('/received', requireAuth, receivedInterests);
router.delete('/:id', requireAuth, validate({ params: idParam }), withdrawInterest);

export default router;
