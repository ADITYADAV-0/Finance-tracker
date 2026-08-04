const mongoose = require('mongoose');

// Validation helper functions
const validators = {
  isValidEmail: (email) => {
    const emailRegex = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/;
    return emailRegex.test(email);
  },
  
  isValidObjectId: (id) => {
    return mongoose.Types.ObjectId.isValid(id);
  },
  
  isPositiveNumber: (num) => {
    return typeof num === 'number' && !isNaN(num) && num > 0;
  },
  
  isNonEmptyString: (str) => {
    return typeof str === 'string' && str.trim().length > 0;
  },
  
  isValidDate: (date) => {
    const d = new Date(date);
    return d instanceof Date && !isNaN(d);
  }
};

// Validation middleware factory
const validate = (rules) => {
  return (req, res, next) => {
    const errors = {};
    
    for (const [field, rulesArray] of Object.entries(rules)) {
      const value = req.body[field];
      
      for (const rule of rulesArray) {
        const { type, message, options } = rule;
        
        // Skip validation if field is optional and not provided
        if (type === 'optional' && (value === undefined || value === null || value === '')) {
          break;
        }
        
        switch (type) {
          case 'required':
            if (value === undefined || value === null || value === '') {
              errors[field] = message || `${field} is required`;
            }
            break;
            
          case 'email':
            if (value && !validators.isValidEmail(value)) {
              errors[field] = message || 'Please enter a valid email';
            }
            break;
            
          case 'minLength':
            if (value && value.length < options.length) {
              errors[field] = message || `${field} must be at least ${options.length} characters`;
            }
            break;
            
          case 'maxLength':
            if (value && value.length > options.length) {
              errors[field] = message || `${field} cannot exceed ${options.length} characters`;
            }
            break;
            
          case 'min':
            if (value !== undefined && (typeof value !== 'number' || value <= options.value)) {
              errors[field] = message || `${field} must be greater than ${options.value}`;
            }
            break;
            
          case 'enum':
            if (value && !options.values.includes(value)) {
              errors[field] = message || `${field} must be one of: ${options.values.join(', ')}`;
            }
            break;
            
          case 'match':
            if (value !== req.body[options.field]) {
              errors[field] = message || `${field} must match ${options.field}`;
            }
            break;
            
          case 'date':
            if (value && !validators.isValidDate(value)) {
              errors[field] = message || `${field} must be a valid date`;
            }
            break;
            
          case 'positiveNumber':
            if (value !== undefined && !validators.isPositiveNumber(value)) {
              errors[field] = message || `${field} must be a positive number`;
            }
            break;
        }
        
        // Stop checking other rules if error found
        if (errors[field]) break;
      }
    }
    
    if (Object.keys(errors).length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors
      });
    }
    
    next();
  };
};

// Predefined validation schemas
const authValidation = {
  register: validate({
    name: [
      { type: 'required', message: 'Name is required' },
      { type: 'minLength', options: { length: 2 }, message: 'Name must be at least 2 characters' }
    ],
    email: [
      { type: 'required', message: 'Email is required' },
      { type: 'email' }
    ],
    password: [
      { type: 'required', message: 'Password is required' },
      { type: 'minLength', options: { length: 6 }, message: 'Password must be at least 6 characters' }
    ]
  }),
  
  login: validate({
    email: [
      { type: 'required', message: 'Email is required' },
      { type: 'email' }
    ],
    password: [
      { type: 'required', message: 'Password is required' }
    ]
  }),
  
  updateProfile: validate({
    name: [
      { type: 'optional' },
      { type: 'minLength', options: { length: 2 }, message: 'Name must be at least 2 characters' }
    ]
  })
};

const expenseValidation = {
  create: validate({
    title: [
      { type: 'required', message: 'Title is required' },
      { type: 'minLength', options: { length: 1 }, message: 'Title is required' },
      { type: 'maxLength', options: { length: 100 }, message: 'Title cannot exceed 100 characters' }
    ],
    amount: [
      { type: 'required', message: 'Amount is required' },
      { type: 'positiveNumber', message: 'Amount must be greater than 0' }
    ],
    category: [
      { type: 'required', message: 'Category is required' }
    ],
    transactionType: [
      { type: 'required', message: 'Transaction type is required' },
      { type: 'enum', options: { values: ['Income', 'Expense'] }, message: 'Type must be Income or Expense' }
    ],
    date: [
      { type: 'required', message: 'Date is required' },
      { type: 'date', message: 'Please enter a valid date' }
    ]
  }),
  
  update: validate({
    title: [
      { type: 'optional' },
      { type: 'maxLength', options: { length: 100 }, message: 'Title cannot exceed 100 characters' }
    ],
    amount: [
      { type: 'optional' },
      { type: 'positiveNumber', message: 'Amount must be greater than 0' }
    ],
    category: [{ type: 'optional' }],
    transactionType: [
      { type: 'optional' },
      { type: 'enum', options: { values: ['Income', 'Expense'] }, message: 'Type must be Income or Expense' }
    ],
    date: [
      { type: 'optional' },
      { type: 'date', message: 'Please enter a valid date' }
    ]
  })
};

const categoryValidation = {
  create: validate({
    name: [
      { type: 'required', message: 'Category name is required' },
      { type: 'minLength', options: { length: 1 }, message: 'Category name is required' },
      { type: 'maxLength', options: { length: 50 }, message: 'Category name cannot exceed 50 characters' }
    ],
    type: [
      { type: 'required', message: 'Type is required' },
      { type: 'enum', options: { values: ['Income', 'Expense'] }, message: 'Type must be Income or Expense' }
    ]
  }),
  
  update: validate({
    name: [
      { type: 'optional' },
      { type: 'maxLength', options: { length: 50 }, message: 'Category name cannot exceed 50 characters' }
    ],
    type: [
      { type: 'optional' },
      { type: 'enum', options: { values: ['Income', 'Expense'] }, message: 'Type must be Income or Expense' }
    ]
  })
};

module.exports = {
  validators,
  validate,
  authValidation,
  expenseValidation,
  categoryValidation
};
