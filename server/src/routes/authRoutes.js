const express = require('express');
const { register, login, getMe, listUsers } = require('../controllers/authController');
const { protect, authorizeRoles } = require('../middleware/auth');
const { registerValidation, loginValidation } = require('../validators/authValidators');

const router = express.Router();

router.post('/register', registerValidation, register);
router.post('/login', loginValidation, login);
router.get('/me', protect, getMe);
router.get('/users', protect, authorizeRoles('staff'), listUsers);

module.exports = router;
