const express = require('express');
const router = express.Router();

// Import the service controller
const {
  createService,
  getAllServices,
  getServiceById,
  updateService,
  deleteService
} = require('../controllers/serviceController');

// Import authentication middleware (if you want to protect management routes)
const authMiddleware = require('../middleware/authMiddleware');

// PUBLIC ROUTES: Anyone can view the service list or details
router.get('/', getAllServices);
router.get('/:id', getServiceById);

// PROTECTED ROUTES: Only logged-in users (or admins) can modify services
router.post('/create', authMiddleware, createService);
router.put('/update/:id', authMiddleware, updateService);
router.delete('/delete/:id', authMiddleware, deleteService);

module.exports = router;