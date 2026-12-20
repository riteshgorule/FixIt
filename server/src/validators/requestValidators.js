const { body } = require('express-validator');
const {
  REQUEST_CATEGORIES,
  REQUEST_PRIORITIES,
  REQUEST_STATUSES,
} = require('../models/MaintenanceRequest');

const createRequestValidation = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Title is required')
    .isLength({ max: 160 })
    .withMessage('Title cannot exceed 160 characters'),
  body('description')
    .trim()
    .notEmpty()
    .withMessage('Description is required')
    .isLength({ max: 2000 })
    .withMessage('Description cannot exceed 2000 characters'),
  body('category')
    .notEmpty()
    .withMessage('Category is required')
    .isIn(REQUEST_CATEGORIES)
    .withMessage('Invalid maintenance category'),
  body('priority')
    .optional()
    .isIn(REQUEST_PRIORITIES)
    .withMessage('Invalid priority level'),
  body('location')
    .optional()
    .trim()
    .isLength({ max: 200 })
    .withMessage('Location cannot exceed 200 characters'),
];

const assignRequestValidation = [
  body('staffId')
    .optional({ nullable: true })
    .custom((value) => {
      if (value === null || value === '') return true;
      return typeof value === 'string' && value.trim().length > 0;
    })
    .withMessage('staffId must be a valid user ID or empty'),
];

const updateStatusValidation = [
  body('status')
    .notEmpty()
    .withMessage('Status is required')
    .isIn(REQUEST_STATUSES)
    .withMessage('Status must be Pending, Assigned, In Progress, Resolved, or Rejected'),
  body('note')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Note cannot exceed 1000 characters'),
];

const resolutionValidation = [
  body('resolutionNotes')
    .trim()
    .notEmpty()
    .withMessage('Resolution notes cannot be empty')
    .isLength({ max: 2000 })
    .withMessage('Resolution notes cannot exceed 2000 characters'),
];

const commentValidation = [
  body('text')
    .trim()
    .notEmpty()
    .withMessage('Comment text cannot be empty')
    .isLength({ max: 1000 })
    .withMessage('Comment cannot exceed 1000 characters'),
];

module.exports = {
  createRequestValidation,
  assignRequestValidation,
  updateStatusValidation,
  resolutionValidation,
  commentValidation,
};
