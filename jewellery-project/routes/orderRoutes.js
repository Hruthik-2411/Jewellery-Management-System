const express = require('express');
const router  = express.Router();

const {
  createOrder,
  getAllOrders,
  getOrderById,
  updateOrderStatus,
  updateOrder,
} = require('../controllers/orderController');

const { protect }        = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

router.route('/')
  .get(protect,  authorizeRoles('owner', 'staff'), getAllOrders)
  .post(protect, authorizeRoles('owner', 'staff'), createOrder);

router.route('/:id')
  .get(protect, authorizeRoles('owner', 'staff'), getOrderById)
  .put(protect, authorizeRoles('owner', 'staff'), updateOrder);

router.put('/:id/status',
  protect, authorizeRoles('owner', 'staff'), updateOrderStatus);

module.exports = router;