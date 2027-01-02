import { Hono } from 'hono';
import { list, create, update, remove } from '../controllers/categoryController';
import { authMiddleware } from '../middleware/auth';

const router = new Hono();

// All category routes require authentication
router.use('*', authMiddleware);

router.get('/', list);
router.post('/', create);
router.put('/:id', update);
router.delete('/:id', remove);

export default router;
