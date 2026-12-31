const express = require('express');
const {
  getCalendarBlocks,
  createCalendarBlock,
  updateCalendarBlock,
  deleteCalendarBlock,
} = require('../controllers/calendarBlockController');
const { protect, isAdmin } = require('../middlewares/authMiddleware');

const router = express.Router();

router.use(protect, isAdmin);
router.get('/', getCalendarBlocks);
router.post('/', createCalendarBlock);
router.put('/:id', updateCalendarBlock);
router.delete('/:id', deleteCalendarBlock);

module.exports = router;
