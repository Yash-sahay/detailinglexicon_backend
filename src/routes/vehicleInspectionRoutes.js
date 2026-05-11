const express = require('express');

const router = express.Router();

const {
  createInspection,
  getAllInspections,
  getInspectionById,
  updateInspection,
  deleteInspection,
} = require('../controllers/vehicleInspectionController');

const authMiddleware = require('../middleware/authMiddleware');


// CREATE
router.post(
  '/',
  authMiddleware,
  createInspection
);


// GET ALL
router.get(
  '/',
  authMiddleware,
  getAllInspections
);


// GET SINGLE
router.get(
  '/:id',
  authMiddleware,
  getInspectionById
);


// UPDATE
router.put(
  '/:id',
  authMiddleware,
  updateInspection
);


// DELETE
router.delete(
  '/:id',
  authMiddleware,
  deleteInspection
);


module.exports = router;