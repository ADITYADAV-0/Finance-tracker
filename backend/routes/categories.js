const express = require('express');
const Category = require('../models/Category');
const authMiddleware = require('../middleware/auth');
const { categoryValidation } = require('../middleware/validation');
const router = express.Router();

// All routes require authentication
router.use(authMiddleware);

// Default categories to create for new users
const defaultCategories = [
  // Income categories
  { name: 'Salary', type: 'Income', isDefault: true, icon: 'Briefcase' },
  { name: 'Freelancing', type: 'Income', isDefault: true, icon: 'Laptop' },
  { name: 'Investment', type: 'Income', isDefault: true, icon: 'TrendingUp' },
  // Expense categories
  { name: 'Food', type: 'Expense', isDefault: true, icon: 'UtensilsCrossed' },
  { name: 'Transport', type: 'Expense', isDefault: true, icon: 'Car' },
  { name: 'Shopping', type: 'Expense', isDefault: true, icon: 'ShoppingCart' },
  { name: 'Entertainment', type: 'Expense', isDefault: true, icon: 'Gamepad2' },
  { name: 'Education', type: 'Expense', isDefault: true, icon: 'GraduationCap' },
  { name: 'Healthcare', type: 'Expense', isDefault: true, icon: 'Heart' },
  { name: 'Bills', type: 'Expense', isDefault: true, icon: 'Receipt' }
];

// @route   POST /api/categories
// @desc    Create a new category
// @access  Private
router.post('/', categoryValidation.create, async (req, res, next) => {
  try {
    const { name, type, icon } = req.body;

    const category = await Category.create({
      userId: req.user.id,
      name,
      type,
      icon: icon || 'Tag'
    });

    res.status(201).json({
      success: true,
      message: 'Category created successfully',
      data: category
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/categories
// @desc    Get all categories for user (including defaults)
// @access  Private
router.get('/', async (req, res, next) => {
  try {
    const { type } = req.query;

    // Build filter
    const filter = { userId: req.user.id };
    if (type) {
      filter.type = type;
    }

    // Get user's custom categories
    let categories = await Category.find(filter).sort({ createdAt: -1 });

    // Check if user has any categories, if not create defaults
    const allCategories = await Category.find({ userId: req.user.id });
    if (allCategories.length === 0) {
      // Create default categories for this user
      const userDefaults = defaultCategories.map(cat => ({
        ...cat,
        userId: req.user.id
      }));
      await Category.insertMany(userDefaults);
      
      // Re-fetch with filter
      categories = await Category.find(filter).sort({ createdAt: -1 });
    }

    res.json({
      success: true,
      data: categories
    });
  } catch (error) {
    next(error);
  }
});

// @route   PUT /api/categories/:id
// @desc    Update a category (custom only)
// @access  Private
router.put('/:id', categoryValidation.update, async (req, res, next) => {
  try {
    // Find category and check if it's default
    const existingCategory = await Category.findOne({
      _id: req.params.id,
      userId: req.user.id
    });

    if (!existingCategory) {
      return res.status(404).json({
        success: false,
        message: 'Category not found'
      });
    }

    // Prevent editing default categories
    if (existingCategory.isDefault) {
      return res.status(403).json({
        success: false,
        message: 'Default categories cannot be edited'
      });
    }

    const { name, type, icon } = req.body;
    const updateData = {};
    if (name !== undefined) updateData.name = name;
    if (type !== undefined) updateData.type = type;
    if (icon !== undefined) updateData.icon = icon;

    const category = await Category.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      updateData,
      { new: true, runValidators: true }
    );

    res.json({
      success: true,
      message: 'Category updated successfully',
      data: category
    });
  } catch (error) {
    next(error);
  }
});

// @route   DELETE /api/categories/:id
// @desc    Delete a category (custom only)
// @access  Private
router.delete('/:id', async (req, res, next) => {
  try {
    // Find category and check if it's default
    const category = await Category.findOne({
      _id: req.params.id,
      userId: req.user.id
    });

    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found'
      });
    }

    // Prevent deleting default categories
    if (category.isDefault) {
      return res.status(403).json({
        success: false,
        message: 'Default categories cannot be deleted'
      });
    }

    await Category.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.id
    });

    res.json({
      success: true,
      message: 'Category deleted successfully'
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
