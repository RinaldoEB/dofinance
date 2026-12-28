const { validationResult } = require('express-validator');
const Transaction = require('../models/Transaction');
const Category = require('../models/Category');

const create = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }

  const { categoryId, type, amount, description, transactionDate } = req.body;
  const userId = req.user.id;

  try {
    // Verify category belongs to user or is default
    const category = await Category.findById(categoryId, userId);
    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found.' });
    }
    if (category.type !== type) {
      return res.status(400).json({ success: false, message: 'Category type does not match transaction type.' });
    }

    const id = await Transaction.create({
      userId, categoryId, type, amount, description, transactionDate,
    });

    const transaction = await Transaction.findById(id, userId);
    res.status(201).json({ success: true, transaction });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to create transaction.' });
  }
};

const list = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }

  const userId = req.user.id;
  const {
    page = 1, limit = 20, startDate, endDate, type, categoryId,
  } = req.query;

  try {
    const transactions = await Transaction.findByUser(userId, {
      page: parseInt(page, 10),
      limit: parseInt(limit, 10),
      startDate,
      endDate,
      type,
      categoryId,
    });
    const total = await Transaction.countByUser(userId, {
      startDate, endDate, type, categoryId,
    });

    res.json({
      success: true,
      transactions,
      pagination: {
        page: parseInt(page, 10),
        limit: parseInt(limit, 10),
        total,
        totalPages: Math.ceil(total / parseInt(limit, 10)),
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to fetch transactions.' });
  }
};

const update = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }

  const { id } = req.params;
  const userId = req.user.id;
  const updates = req.body;

  try {
    const existing = await Transaction.findById(id, userId);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Transaction not found.' });
    }

    // If changing category or type, validate compatibility
    if (updates.categoryId) {
      const category = await Category.findById(updates.categoryId, userId);
      if (!category) {
        return res.status(404).json({ success: false, message: 'Category not found.' });
      }
      const targetType = updates.type || existing.type;
      if (category.type !== targetType) {
        return res.status(400).json({ success: false, message: 'Category type does not match transaction type.' });
      }
    }

    const updated = await Transaction.update(id, userId, updates);
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Transaction not found or no changes made.' });
    }

    const transaction = await Transaction.findById(id, userId);
    res.json({ success: true, transaction });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to update transaction.' });
  }
};

const remove = async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;

  try {
    const deleted = await Transaction.delete(id, userId);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Transaction not found.' });
    }
    res.json({ success: true, message: 'Transaction deleted.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to delete transaction.' });
  }
};

const summary = async (req, res) => {
  const userId = req.user.id;
  const { startDate, endDate } = req.query;

  try {
    const rows = await Transaction.getSummary(userId, { startDate, endDate });

    let totalIncome = 0;
    let totalExpense = 0;
    rows.forEach((row) => {
      const total = parseFloat(row.total || 0);
      if (row.type === 'income') totalIncome = total;
      if (row.type === 'expense') totalExpense = total;
    });

    res.json({
      success: true,
      totalIncome,
      totalExpense,
      balance: totalIncome - totalExpense,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to fetch summary.' });
  }
};

const byCategory = async (req, res) => {
  const userId = req.user.id;
  const { startDate, endDate } = req.query;

  try {
    const rows = await Transaction.getByCategory(userId, { startDate, endDate });
    res.json({ success: true, data: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to fetch category breakdown.' });
  }
};

const monthlyTrends = async (req, res) => {
  const userId = req.user.id;
  const { months = 6 } = req.query;

  try {
    const rows = await Transaction.getMonthlyTrends(userId, parseInt(months, 10));
    res.json({ success: true, data: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to fetch trends.' });
  }
};

module.exports = { create, list, update, remove, summary, byCategory, monthlyTrends };
