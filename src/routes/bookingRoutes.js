const express = require('express');
const router = express.Router();

// Import the service controller
const {
  createService,
  getAllServices,
  getServiceById,
  updateService,
  deleteService,
  createBooking,
  getAllBookings
} = require('../controllers/bookingController');

// Import authentication middleware (if you want to protect management routes)
const authMiddleware = require('../middleware/authMiddleware');

// PUBLIC ROUTES: Anyone can view the service list or details
router.get('/', getAllBookings);

// PROTECTED ROUTES: Only logged-in users (or admins) can modify services
router.put('/create', authMiddleware, createBooking);

module.exports = router;