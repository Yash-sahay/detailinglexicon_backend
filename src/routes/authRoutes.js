const express = require('express');

const router = express.Router();

const {
  register,
  login,
  profile,
  getRoles,
  createRole,
  getCustomers,
} = require('../controllers/authController');

const authMiddleware = require('../middleware/authMiddleware');

router.post('/register', register);
router.post('/login', login);
router.get('/profile', authMiddleware, profile);
router.get('/get_roles', authMiddleware, getRoles);
router.put('/create_role', authMiddleware, createRole);
router.get('/get_customers', authMiddleware, getCustomers);

module.exports = router;
