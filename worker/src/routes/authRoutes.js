import { Hono } from 'hono';
import { register, login, me } from '../controllers/authController';
import { authMiddleware } from '../middleware/auth';

const router = new Hono();

// Public auth routes
router.post('/register', register);
router.post('/login', login);

// Protected: current user profile
router.get('/me', authMiddleware, me);

export default router;
