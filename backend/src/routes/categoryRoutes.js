const express = require('express');
const { body, param } = require('express-validator');
const { list, create, update, remove } = require('../controllers/categoryController');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

router.use(authMiddleware);

router.get('/', list);

router.post(
  '/',
  [
    body('name').trim().notEmpty().withMessage('Category name is required.'),
    body('type').isIn(['income', 'expense']).withMessage("Type must be 'income' or 'expense'."),
    body('color').optional().trim().isLength({ min: 3, max: 20 }),
    body('icon').optional().trim(),
  ],
  create
);

router.put(
  '/:id',
  [
    param('id').isInt(),
    body('name').optional().trim().notEmpty(),
    body('type').optional().isIn(['income', 'expense']),
    body('color').optional().trim(),
    body('icon').optional().trim(),
  ],
  update
);

router.delete('/:id', [param('id').isInt()], remove);

module.exports = router;
