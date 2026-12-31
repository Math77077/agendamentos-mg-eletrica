const express = require('express');
const router = express.Router();
const {
  getServices,
  getServiceById,
  getAllServices,
  createService,
  updateService,
  deleteService,
} = require('../controllers/serviceController');
const { protect, isAdmin } = require('../middlewares/authMiddleware');

router.get('/', getServices);
router.get('/admin/all', protect, isAdmin, getAllServices);
router.get('/:id', getServiceById);

router.post('/', protect, isAdmin, createService);
router.put('/:id', protect, isAdmin, updateService);
router.delete('/:id', protect, isAdmin, deleteService);

module.exports = router;