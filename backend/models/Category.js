const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema({
  userId: {
    type: String,
    required: [true, 'User ID is required']
  },
  name: {
    type: String,
    required: [true, 'Category name is required'],
    trim: true,
    maxlength: [50, 'Category name cannot exceed 50 characters']
  },
  type: {
    type: String,
    enum: {
      values: ['Income', 'Expense'],
      message: 'Type must be either Income or Expense'
    },
    required: [true, 'Type is required']
  },
  isDefault: {
    type: Boolean,
    default: false
  },
  icon: {
    type: String,
    default: 'Tag'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Compound index to prevent duplicate category names per user per type
categorySchema.index({ userId: 1, name: 1, type: 1 }, { unique: true });

module.exports = mongoose.model('Category', categorySchema);
