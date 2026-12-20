const express = require('express');
const { getUserStats, getStaffStats } = require('../controllers/statsController');
const { protect, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.get('/user', getUserStats);
router.get('/staff', authorizeRoles('staff'), getStaffStats);

module.exports = router;
