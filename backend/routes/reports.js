const express = require('express');
const Expense = require('../models/Expense');
const authMiddleware = require('../middleware/auth');
const router = express.Router();

// All routes require authentication
router.use(authMiddleware);

// Helper: Get date range
const getDateRange = (period) => {
  const now = new Date();
  const start = new Date();
  
  switch (period) {
    case 'thisMonth':
      start.setDate(1);
      start.setHours(0, 0, 0, 0);
      break;
    case 'lastMonth':
      start.setMonth(start.getMonth() - 1);
      start.setDate(1);
      start.setHours(0, 0, 0, 0);
      now.setDate(0);
      now.setHours(23, 59, 59, 999);
      break;
    case 'last3Months':
      start.setMonth(start.getMonth() - 3);
      start.setHours(0, 0, 0, 0);
      break;
    case 'thisYear':
      start.setMonth(0, 1);
      start.setHours(0, 0, 0, 0);
      break;
    default:
      // Default to this month
      start.setDate(1);
      start.setHours(0, 0, 0, 0);
  }
  
  return { start, end: now };
};

// @route   GET /api/reports/dashboard
// @desc    Get dashboard summary data
// @access  Private
router.get('/dashboard', async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { period = 'thisMonth' } = req.query;
    
    const { start, end } = getDateRange(period);

    // Get all transactions for the period
    const transactions = await Expense.find({
      userId,
      date: { $gte: start, $lte: end }
    });

    // Calculate totals
    const totalIncome = transactions
      .filter(t => t.transactionType === 'Income')
      .reduce((sum, t) => sum + t.amount, 0);

    const totalExpenses = transactions
      .filter(t => t.transactionType === 'Expense')
      .reduce((sum, t) => sum + t.amount, 0);

    const currentBalance = totalIncome - totalExpenses;
    const transactionCount = transactions.length;

    // Get category breakdown for expenses
    const categoryMap = {};
    transactions
      .filter(t => t.transactionType === 'Expense')
      .forEach(t => {
        if (!categoryMap[t.category]) {
          categoryMap[t.category] = 0;
        }
        categoryMap[t.category] += t.amount;
      });

    const categoryBreakdown = Object.entries(categoryMap)
      .map(([name, amount]) => ({ name, amount }))
      .sort((a, b) => b.amount - a.amount);

    // Get recent transactions (last 10)
    const recentTransactions = await Expense.find({ userId })
      .sort({ date: -1 })
      .limit(10);

    res.json({
      success: true,
      data: {
        summary: {
          totalIncome,
          totalExpenses,
          currentBalance,
          transactionCount
        },
        categoryBreakdown,
        recentTransactions
      }
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/reports/monthly
// @desc    Get monthly income vs expenses
// @access  Private
router.get('/monthly', async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { months = 12 } = req.query;
    
    const now = new Date();
    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - parseInt(months) + 1);
    startDate.setDate(1);
    startDate.setHours(0, 0, 0, 0);

    const transactions = await Expense.find({
      userId,
      date: { $gte: startDate, $lte: now }
    });

    // Group by month
    const monthlyData = {};
    
    // Initialize all months with 0
    for (let i = 0; i < parseInt(months); i++) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      monthlyData[key] = { month: key, income: 0, expense: 0 };
    }

    // Fill with actual data
    transactions.forEach(t => {
      const d = new Date(t.date);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      if (monthlyData[key]) {
        if (t.transactionType === 'Income') {
          monthlyData[key].income += t.amount;
        } else {
          monthlyData[key].expense += t.amount;
        }
      }
    });

    // Convert to array and sort
    const result = Object.values(monthlyData).sort((a, b) => a.month.localeCompare(b.month));

    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/reports/category
// @desc    Get category breakdown for expenses
// @access  Private
router.get('/category', async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { period = 'thisMonth' } = req.query;
    
    const { start, end } = getDateRange(period);

    const transactions = await Expense.find({
      userId,
      date: { $gte: start, $lte: end },
      transactionType: 'Expense'
    });

    // Group by category
    const categoryMap = {};
    transactions.forEach(t => {
      if (!categoryMap[t.category]) {
        categoryMap[t.category] = 0;
      }
      categoryMap[t.category] += t.amount;
    });

    // Calculate total and percentages
    const total = Object.values(categoryMap).reduce((sum, amount) => sum + amount, 0);
    
    const result = Object.entries(categoryMap)
      .map(([name, amount]) => ({
        name,
        amount,
        percentage: total > 0 ? ((amount / total) * 100).toFixed(1) : 0
      }))
      .sort((a, b) => b.amount - a.amount);

    res.json({
      success: true,
      data: {
        categories: result,
        total
      }
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/reports/statistics
// @desc    Get financial statistics
// @access  Private
router.get('/statistics', async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { period = 'thisYear' } = req.query;
    
    const { start, end } = getDateRange(period);

    const transactions = await Expense.find({
      userId,
      date: { $gte: start, $lte: end }
    });

    if (transactions.length === 0) {
      return res.json({
        success: true,
        data: {
          highestExpense: null,
          highestIncome: null,
          averageMonthlySpending: 0,
          averageMonthlyIncome: 0
        }
      });
    }

    // Highest expense
    const expenses = transactions.filter(t => t.transactionType === 'Expense');
    const highestExpense = expenses.length > 0 
      ? expenses.reduce((max, t) => t.amount > max.amount ? t : max, expenses[0])
      : null;

    // Highest income
    const incomes = transactions.filter(t => t.transactionType === 'Income');
    const highestIncome = incomes.length > 0
      ? incomes.reduce((max, t) => t.amount > max.amount ? t : max, incomes[0])
      : null;

    // Calculate monthly averages
    const monthlyTotals = {};
    transactions.forEach(t => {
      const d = new Date(t.date);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      if (!monthlyTotals[key]) {
        monthlyTotals[key] = { income: 0, expense: 0 };
      }
      if (t.transactionType === 'Income') {
        monthlyTotals[key].income += t.amount;
      } else {
        monthlyTotals[key].expense += t.amount;
      }
    });

    const monthlyValues = Object.values(monthlyTotals);
    const monthCount = monthlyValues.length || 1;

    const totalMonthlySpending = monthlyValues.reduce((sum, m) => sum + m.expense, 0);
    const totalMonthlyIncome = monthlyValues.reduce((sum, m) => sum + m.income, 0);

    const averageMonthlySpending = totalMonthlySpending / monthCount;
    const averageMonthlyIncome = totalMonthlyIncome / monthCount;

    res.json({
      success: true,
      data: {
        highestExpense: highestExpense ? {
          title: highestExpense.title,
          amount: highestExpense.amount,
          category: highestExpense.category,
          date: highestExpense.date
        } : null,
        highestIncome: highestIncome ? {
          title: highestIncome.title,
          amount: highestIncome.amount,
          category: highestIncome.category,
          date: highestIncome.date
        } : null,
        averageMonthlySpending,
        averageMonthlyIncome
      }
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
