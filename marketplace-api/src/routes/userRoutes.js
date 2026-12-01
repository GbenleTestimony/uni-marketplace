import { Router } from 'express';
import { updateMe } from '../controllers/userController.js';
import { validate } from '../middleware/validate.js';
import { requireAuth } from '../middleware/auth.js';
import { updateMeBody } from '../validators/user.js';

const router = Router();

router.patch('/me', requireAuth, validate({ body: updateMeBody }), updateMe);

export default router;
