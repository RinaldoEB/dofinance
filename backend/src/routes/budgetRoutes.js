const express = require('express');
const { body, param, query } = require('express-validator');
const { list, create, update, remove, utilization } = require('../controllers/budgetController');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

router.use(authMiddleware);

router.get('/', list);

router.post(
  '/',
  [
    body('categoryId').isInt().withMessage('Valid category is required.'),
    body('amount').isNumeric().isFloat({ min: 0 }).withMessage('Amount must be a positive number.'),
    body('startDate').isISO8601().withMessage('Valid start date is required.'),
    body('endDate').isISO8601().withMessage('Valid end date is required.'),
  ],
  create
);

router.put(
  '/:id',
  [
    param('id').isInt(),
    body('amount').optional().isNumeric().isFloat({ min: 0 }),
    body('startDate').optional().isISO8601(),
    body('endDate').optional().isISO8601(),
    body('categoryId').optional().isInt(),
  ],
  update
);

router.delete('/:id', [param('id').isInt()], remove);

router.get(
  '/utilization',
  [
    query('startDate').optional().isISO8601(),
    query('endDate').optional().isISO8601(),
  ],
  utilization
);

module.exports = router;
