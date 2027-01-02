import { Hono } from 'hono';
import {
  create, list, update, remove, summary, byCategory, monthlyTrends,
} from '../controllers/transactionController';
import { authMiddleware } from '../middleware/auth';

const router = new Hono();

// All transaction routes require authentication
router.use('*', authMiddleware);

router.post('/', create);

router.get('/', list);

router.get('/summary', summary);
router.get('/by-category', byCategory);
router.get('/monthly-trends', monthlyTrends);

router.put('/:id', update);
router.delete('/:id', remove);

export default router;
