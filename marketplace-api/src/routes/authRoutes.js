import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { signup, login, me } from '../controllers/authController.js';
import { validate } from '../middleware/validate.js';
import { requireAuth } from '../middleware/auth.js';
import { signupBody, loginBody } from '../validators/auth.js';

// Stricter limit on signup/login to slow down password guessing.
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: { message: 'Too many attempts, please try again later' } },
});

const router = Router();

router.post('/signup', authLimiter, validate({ body: signupBody }), signup);
router.post('/login', authLimiter, validate({ body: loginBody }), login);
router.get('/me', requireAuth, me);

export default router;
