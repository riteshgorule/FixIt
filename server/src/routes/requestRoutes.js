const express = require('express');
const {
  createRequest,
  getRequests,
  getRequestById,
  assignRequest,
  updateRequestStatus,
  saveResolutionNotes,
  addComment,
  getCommentsAndHistory,
} = require('../controllers/requestController');
const { protect, authorizeRoles } = require('../middleware/auth');
const {
  createRequestValidation,
  assignRequestValidation,
  updateStatusValidation,
  resolutionValidation,
  commentValidation,
} = require('../validators/requestValidators');

const router = express.Router();

router.use(protect);

router.post('/', createRequestValidation, createRequest);
router.get('/', getRequests);
router.get('/:id', getRequestById);

router.patch('/:id/assign', authorizeRoles('staff'), assignRequestValidation, assignRequest);
router.patch('/:id/status', authorizeRoles('staff'), updateStatusValidation, updateRequestStatus);
router.patch(
  '/:id/resolution',
  authorizeRoles('staff'),
  resolutionValidation,
  saveResolutionNotes
);

router.get('/:id/comments', getCommentsAndHistory);
router.post('/:id/comments', authorizeRoles('staff'), commentValidation, addComment);

module.exports = router;
