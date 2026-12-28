const express = require('express');
const { body, param, query } = require('express-validator');
const {
  create, list, update, remove, summary, byCategory, monthlyTrends,
} = require('../controllers/transactionController');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

router.use(authMiddleware);

router.post(
  '/',
  [
    body('categoryId').isInt().withMessage('Valid category is required.'),
    body('type').isIn(['income', 'expense']).withMessage("Type must be 'income' or 'expense'."),
    body('amount').isNumeric().isFloat({ min: 0 }).withMessage('Amount must be a positive number.'),
    body('transactionDate').isISO8601().withMessage('Valid transaction date is required.'),
    body('description').optional().trim(),
  ],
  create
);

router.get(
  '/',
  [
    query('page').optional().isInt({ min: 1 }),
    query('limit').optional().isInt({ min: 1, max: 100 }),
    query('startDate').optional().isISO8601(),
    query('endDate').optional().isISO8601(),
    query('type').optional().isIn(['income', 'expense']),
    query('categoryId').optional().isInt(),
  ],
  list
);

router.get('/summary', summary);
router.get('/by-category', byCategory);
router.get('/monthly-trends', monthlyTrends);

router.put(
  '/:id',
  [
    param('id').isInt(),
    body('categoryId').optional().isInt(),
    body('type').optional().isIn(['income', 'expense']),
    body('amount').optional().isNumeric().isFloat({ min: 0 }),
    body('transactionDate').optional().isISO8601(),
    body('description').optional().trim(),
  ],
  update
);

router.delete('/:id', [param('id').isInt()], remove);

module.exports = router;
