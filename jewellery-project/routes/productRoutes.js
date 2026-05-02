const express = require('express');
const router  = express.Router();

const {
  addProduct,
  getAllProducts,
  getProductById,
  updateProduct,
  updateStockCount,
  deleteProduct,
  toggleVisibility,
  getInventorySummary,
} = require('../controllers/productController');

const { protect, optionalProtect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');
const { upload }         = require('../middleware/uploadMiddleware');

// ── PUBLIC routes — no login needed ──────────────────────────────────────────
router.get('/', optionalProtect, getAllProducts);


// IMPORTANT — /admin/summary must come BEFORE /:id
// Otherwise Express thinks "summary" is a product ID
router.get(
  '/admin/summary',
  protect,
  authorizeRoles('owner', 'staff'),
  getInventorySummary
);

router.get('/:id', getProductById);

// ── PRIVATE routes ────────────────────────────────────────────────────────────

// Add product — use upload.any() so it works with both
// form-data (with images) AND raw JSON (without images)
router.post(
  '/',
  protect,
  authorizeRoles('owner', 'staff'),
  (req, res, next) => {
    // Check if request is multipart (has files) or JSON
    const contentType = req.headers['content-type'] || '';
    if (contentType.includes('multipart/form-data')) {
      upload.array('images', 5)(req, res, next);
    } else {
      next(); // JSON request — skip multer
    }
  },
  addProduct
);

// Update product
router.put(
  '/:id',
  protect,
  authorizeRoles('owner', 'staff'),
  (req, res, next) => {
    const contentType = req.headers['content-type'] || '';
    if (contentType.includes('multipart/form-data')) {
      upload.array('images', 5)(req, res, next);
    } else {
      next();
    }
  },
  updateProduct
);

// Update stock count
router.patch(
  '/:id/stock',
  protect,
  authorizeRoles('owner', 'staff'),
  updateStockCount
);

// Toggle website visibility
router.patch(
  '/:id/toggle-visibility',
  protect,
  authorizeRoles('owner', 'staff'),
  toggleVisibility
);

// Delete product — owner only
router.delete(
  '/:id',
  protect,
  authorizeRoles('owner'),
  deleteProduct
);

module.exports = router;