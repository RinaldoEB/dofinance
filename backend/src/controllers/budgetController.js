const { validationResult } = require('express-validator');
const Budget = require('../models/Budget');
const Category = require('../models/Category');

const list = async (req, res) => {
  const userId = req.user.id;
  try {
    const budgets = await Budget.findByUser(userId);
    res.json({ success: true, budgets });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to fetch budgets.' });
  }
};

const create = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }

  const { categoryId, amount, startDate, endDate } = req.body;
  const userId = req.user.id;

  try {
    const category = await Category.findById(categoryId, userId);
    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found.' });
    }

    const id = await Budget.create({ userId, categoryId, amount, startDate, endDate });
    const budget = await Budget.findById(id, userId);
    res.status(201).json({ success: true, budget });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to create budget.' });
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
    const budget = await Budget.findById(id, userId);
    if (!budget) {
      return res.status(404).json({ success: false, message: 'Budget not found.' });
    }

    const updated = await Budget.update(id, userId, updates);
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Budget not found or no changes made.' });
    }

    const updatedBudget = await Budget.findById(id, userId);
    res.json({ success: true, budget: updatedBudget });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to update budget.' });
  }
};

const remove = async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;

  try {
    const deleted = await Budget.delete(id, userId);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Budget not found.' });
    }
    res.json({ success: true, message: 'Budget deleted.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to delete budget.' });
  }
};

const utilization = async (req, res) => {
  const userId = req.user.id;
  const { startDate, endDate } = req.query;

  try {
    const result = await Budget.getUtilization(userId, { startDate, endDate });
    res.json({ success: true, data: result });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to fetch budget utilization.' });
  }
};

module.exports = { list, create, update, remove, utilization };
