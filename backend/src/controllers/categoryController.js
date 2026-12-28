const { validationResult } = require('express-validator');
const Category = require('../models/Category');

const list = async (req, res) => {
  const userId = req.user.id;
  try {
    const categories = await Category.findByUser(userId);
    res.json({ success: true, categories });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to fetch categories.' });
  }
};

const create = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }

  const { name, type, color, icon } = req.body;
  const userId = req.user.id;

  try {
    const id = await Category.create({ userId, name, type, color, icon, isDefault: false });
    const category = await Category.findById(id, userId);
    res.status(201).json({ success: true, category });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to create category.' });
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
    const category = await Category.findById(id, userId);
    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found.' });
    }

    // System default categories (user_id = null) are read-only for users
    if (category.user_id === null) {
      return res.status(403).json({ success: false, message: 'Default categories cannot be edited.' });
    }

    const updated = await Category.update(id, userId, updates);
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Category not found or no changes made.' });
    }

    const updatedCategory = await Category.findById(id, userId);
    res.json({ success: true, category: updatedCategory });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to update category.' });
  }
};

const remove = async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;

  try {
    const category = await Category.findById(id, userId);
    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found.' });
    }

    // Prevent deleting system default categories
    if (category.user_id === null) {
      return res.status(403).json({ success: false, message: 'Default categories cannot be deleted.' });
    }

    const deleted = await Category.delete(id, userId);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Category not found.' });
    }

    res.json({ success: true, message: 'Category deleted.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to delete category.' });
  }
};

module.exports = { list, create, update, remove };
