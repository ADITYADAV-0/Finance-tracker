const express = require('express');
const Expense = require('../models/Expense');
const authMiddleware = require('../middleware/auth');
const { expenseValidation } = require('../middleware/validation');
const router = express.Router();

// All routes require authentication
router.use(authMiddleware);

// @route   POST /api/expenses
// @desc    Create a new transaction
// @access  Private
router.post('/', expenseValidation.create, async (req, res, next) => {
  try {
    const { title, amount, category, transactionType, date, notes } = req.body;

    const expense = await Expense.create({
      userId: req.user.id,
      title,
      amount,
      category,
      transactionType,
      date,
      notes
    });

    res.status(201).json({
      success: true,
      message: 'Transaction created successfully',
      data: expense
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/expenses
// @desc    Get all transactions with filters
// @access  Private
router.get('/', async (req, res, next) => {
  try {
    const {
      search,
      type,
      category,
      startDate,
      endDate,
      sortBy = 'date',
      sortOrder = 'desc',
      page = 1,
      limit = 10
    } = req.query;

    // Build filter
    const filter = { userId: req.user.id };

    // Search by title
    if (search) {
      filter.title = { $regex: search, $options: 'i' };
    }

    // Filter by transaction type
    if (type && (type === 'Income' || type === 'Expense')) {
      filter.transactionType = type;
    }

    // Filter by category
    if (category) {
      filter.category = category;
    }

    // Filter by date range
    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate);
      if (endDate) filter.date.$lte = new Date(endDate);
    }

    // Build sort
    const sort = {};
    sort[sortBy] = sortOrder === 'asc' ? 1 : -1;

    // Pagination
    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;

    // Execute query
    const [expenses, total] = await Promise.all([
      Expense.find(filter).sort(sort).skip(skip).limit(limitNum),
      Expense.countDocuments(filter)
    ]);

    // Calculate total pages
    const totalPages = Math.ceil(total / limitNum);

    res.json({
      success: true,
      data: {
        transactions: expenses,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          totalPages,
          hasNext: pageNum < totalPages,
          hasPrev: pageNum > 1
        }
      }
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/expenses/:id
// @desc    Get single transaction
// @access  Private
router.get('/:id', async (req, res, next) => {
  try {
    const expense = await Expense.findOne({
      _id: req.params.id,
      userId: req.user.id
    });

    if (!expense) {
      return res.status(404).json({
        success: false,
        message: 'Transaction not found'
      });
    }

    res.json({
      success: true,
      data: expense
    });
  } catch (error) {
    next(error);
  }
});

// @route   PUT /api/expenses/:id
// @desc    Update a transaction
// @access  Private
router.put('/:id', expenseValidation.update, async (req, res, next) => {
  try {
    const { title, amount, category, transactionType, date, notes } = req.body;

    // Build update object with only provided fields
    const updateData = {};
    if (title !== undefined) updateData.title = title;
    if (amount !== undefined) updateData.amount = amount;
    if (category !== undefined) updateData.category = category;
    if (transactionType !== undefined) updateData.transactionType = transactionType;
    if (date !== undefined) updateData.date = date;
    if (notes !== undefined) updateData.notes = notes;

    const expense = await Expense.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      updateData,
      { new: true, runValidators: true }
    );

    if (!expense) {
      return res.status(404).json({
        success: false,
        message: 'Transaction not found'
      });
    }

    res.json({
      success: true,
      message: 'Transaction updated successfully',
      data: expense
    });
  } catch (error) {
    next(error);
  }
});

// @route   DELETE /api/expenses/:id
// @desc    Delete a transaction
// @access  Private
router.delete('/:id', async (req, res, next) => {
  try {
    const expense = await Expense.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.id
    });

    if (!expense) {
      return res.status(404).json({
        success: false,
        message: 'Transaction not found'
      });
    }

    res.json({
      success: true,
      message: 'Transaction deleted successfully'
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
