const express = require('express');
const router  = express.Router();

const {
  createSale,
  getAllSales,
  getSaleById,
  getTodaySales,
  getMonthlySales,
  deleteSale,
} = require('../controllers/saleController');

const { protect }        = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

// Specific routes BEFORE /:id — very important
router.get(
  '/today',
  protect,
  authorizeRoles('owner', 'staff'),
  getTodaySales
);

router.get(
  '/analytics/monthly',
  protect,
  authorizeRoles('owner'),
  getMonthlySales
);

router.route('/')
  .get(protect,  authorizeRoles('owner', 'staff'), getAllSales)
  .post(protect, authorizeRoles('owner', 'staff'), createSale);

router.route('/:id')
  .get(protect,    authorizeRoles('owner', 'staff'), getSaleById)
  .delete(protect, authorizeRoles('owner'),          deleteSale);

module.exports = router;