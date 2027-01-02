import { Hono } from 'hono';
import { list, create, update, remove, utilization } from '../controllers/budgetController';
import { authMiddleware } from '../middleware/auth';

const router = new Hono();

// All budget routes require authentication
router.use('*', authMiddleware);

router.get('/', list);
router.post('/', create);
router.put('/:id', update);
router.delete('/:id', remove);
router.get('/utilization', utilization);

export default router;
