const Product = require('../models/Product');
const path    = require('path');
const fs      = require('fs');

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Add a new product to inventory
// @route   POST /api/products
// @access  Private — owner + staff
// ─────────────────────────────────────────────────────────────────────────────
const addProduct = async (req, res) => {
  const {
    name,
    category,
    metalType,
    purity,
    weightFrom,
    weightTo,
    stockCount,
    description,
    descriptionTelugu,
    costPricePerGram,
    agent,
    isVisible,
  } = req.body;

  // Validate required fields
  if (!name || !category || !metalType || !purity || !weightFrom || !weightTo) {
    res.status(400);
    throw new Error('Please provide name, category, metalType, purity, weightFrom, weightTo');
  } 

  // Handle uploaded images
  // req.files is set by multer upload middleware
  // Each file has a path (local) or secure_url (cloudinary)
  // Handle uploaded images — optional
let images = [];
if (req.files && req.files.length > 0) {
  images = req.files.map((file) => ({
    url:      file.path,
    publicId: file.filename || '',
  }));
}

  const product = await Product.create({
    name:              name.trim(),
    category,
    metalType,
    purity,
    weightFrom:        parseFloat(weightFrom),
    weightTo:          parseFloat(weightTo),
    stockCount:        parseInt(stockCount)    || 0,
    description:       description             || '',
    descriptionTelugu: descriptionTelugu       || '',
    costPricePerGram:  parseFloat(costPricePerGram) || 0,
    agent:             agent                   || null,
    isVisible:         isVisible !== undefined ? isVisible : true,
    images,
    createdBy: req.user._id,
  });

  res.status(201).json({
    success: true,
    message: 'Product added to inventory',
    data:    product,
  });
};

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Get all products — with filters
// @route   GET /api/products
// @access  Public (customer can see visible products)
//          Private (staff/owner can see all including hidden)
// ─────────────────────────────────────────────────────────────────────────────
const getAllProducts = async (req, res) => {
  const {
    metalType,
    category,
    purity,
    isVisible,
    inStock,
    page,
    limit,
    search,
  } = req.query;

  const filter = {};

  // If request comes from customer frontend (no auth token)
  // only show visible items
  // If from admin, show all
  if (!req.user) {
  filter.isVisible = true;
  filter.isAvailableInShop = true;
} else if (req.query.includeHidden !== 'true') {
  // admin but not explicitly asking for all — apply isVisible filter if passed
  if (isVisible === 'true')  filter.isVisible = true;
  if (isVisible === 'false') filter.isVisible = false;
}
// if includeHidden=true — no isVisible filter at all, return everything
  if (metalType)  filter.metalType = metalType;
  if (category)   filter.category  = category;
  if (purity)     filter.purity    = purity;

  // isVisible filter — admin can filter by this
  if (isVisible === 'true')  filter.isVisible = true;
  if (isVisible === 'false') filter.isVisible = false;
  

  // Only show items with stock > 0
  if (inStock === 'true') {
    filter.stockCount = { $gt: 0 };
  }

  // Search by name
  if (search) {
    filter.name = { $regex: search, $options: 'i' };
  }

  const pageNum   = parseInt(page)  || 1;
  const limitNum  = parseInt(limit) || 20;
  const skipCount = (pageNum - 1) * limitNum;

  // For customer frontend — never send costPricePerGram
  // That field is confidential
  const selectFields = req.user && req.user.role === 'owner'
    ? ''                        // owner sees everything
    : '-costPricePerGram';     // others never see cost price

  const products = await Product.find(filter)
    .select(selectFields)
    .sort({ createdAt: -1 })
    .skip(skipCount)
    .limit(limitNum)
    .populate('agent', 'name phone')
    .populate('createdBy', 'name');
  console.log('Query params:', req.query);
  console.log('Filter being applied:', filter);

  const totalCount = await Product.countDocuments(filter);

  res.status(200).json({
    success: true,
    count:        products.length,
    totalCount,
    pagination: {
      currentPage: pageNum,
      totalPages:  Math.ceil(totalCount / limitNum),
    },
    data: products,
  });
};

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Get a single product by ID
// @route   GET /api/products/:id
// @access  Public
// ─────────────────────────────────────────────────────────────────────────────
const getProductById = async (req, res) => {
  const product = await Product.findById(req.params.id)
    .select('-costPricePerGram')   // never expose cost price
    .populate('agent', 'name phone')
    .populate('createdBy', 'name');

  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  res.status(200).json({
    success: true,
    data:    product,
  });
};

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Update product details
// @route   PUT /api/products/:id
// @access  Private — owner + staff
// ─────────────────────────────────────────────────────────────────────────────
const updateProduct = async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  // Update only the fields that were sent
  const updatableFields = [
    'name', 'category', 'metalType', 'purity',
    'weightFrom', 'weightTo', 'description',
    'descriptionTelugu', 'isVisible', 'isAvailableInShop',
    'agent',
  ];

  updatableFields.forEach((field) => {
    if (req.body[field] !== undefined) {
      product[field] = req.body[field];
    }
  });

  // Only owner can update cost price
  if (req.user.role === 'owner' && req.body.costPricePerGram !== undefined) {
    product.costPricePerGram = parseFloat(req.body.costPricePerGram);
  }

  // Handle new image uploads
  if (req.files && req.files.length > 0) {
    const newImages = req.files.map((file) => ({
      url:      file.path,
      publicId: file.filename,
    }));
    // Add new images to existing ones
    product.images = [...product.images, ...newImages];
  }

  const updated = await product.save();

  res.status(200).json({
    success: true,
    message: 'Product updated',
    data:    updated,
  });
};

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Update stock count — add or subtract
// @route   PATCH /api/products/:id/stock
// @access  Private — owner + staff
// ─────────────────────────────────────────────────────────────────────────────
const updateStockCount = async (req, res) => {
  const { action, quantity } = req.body;
  // action = 'add' or 'subtract' or 'set'
  // quantity = number of pieces

  if (!action || quantity === undefined) {
    res.status(400);
    throw new Error('Please provide action (add/subtract/set) and quantity');
  }

  const product = await Product.findById(req.params.id);

  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  const qty = parseInt(quantity);

  if (action === 'add') {
    product.stockCount += qty;
  } else if (action === 'subtract') {
    if (product.stockCount < qty) {
      res.status(400);
      throw new Error(
        `Cannot subtract ${qty}. Current stock is only ${product.stockCount}`
      );
    }
    product.stockCount -= qty;
  } else if (action === 'set') {
    product.stockCount = qty;
  } else {
    res.status(400);
    throw new Error('Action must be add, subtract, or set');
  }

  await product.save();

  res.status(200).json({
    success: true,
    message: `Stock ${action === 'add' ? 'increased' : action === 'subtract' ? 'decreased' : 'set'} successfully`,
    data: {
      productId:      product._id,
      name:           product.name,
      newStockCount:  product.stockCount,
    },
  });
};

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Delete a product
// @route   DELETE /api/products/:id
// @access  Private — owner only
// ─────────────────────────────────────────────────────────────────────────────
const deleteProduct = async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  // Delete local image files when product is deleted
  if (product.images && product.images.length > 0) {
    product.images.forEach((img) => {
      // img.url for local storage is the file path
      if (img.url && fs.existsSync(img.url)) {
        fs.unlinkSync(img.url);
      }
    });
  }

  await product.deleteOne();

  res.status(200).json({
    success: true,
    message: `Product "${product.name}" deleted from inventory`,
  });
};

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Toggle product visibility on customer website
// @route   PATCH /api/products/:id/toggle-visibility
// @access  Private — owner + staff
// ─────────────────────────────────────────────────────────────────────────────
const toggleVisibility = async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  product.isVisible = !product.isVisible;
  await product.save();

  res.status(200).json({
    success: true,
    message: `Product is now ${product.isVisible ? 'visible' : 'hidden'} on website`,
    data: {
      productId: product._id,
      name:      product.name,
      isVisible: product.isVisible,
    },
  });
};

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Get inventory summary — stock counts by category
// @route   GET /api/products/summary
// @access  Private — owner + staff
// ─────────────────────────────────────────────────────────────────────────────
const getInventorySummary = async (req, res) => {
  // Aggregate — count items and total stock per metal type
  const summary = await Product.aggregate([
    {
      $group: {
        _id:            '$metalType',
        totalItems:     { $sum: 1 },
        totalStock:     { $sum: '$stockCount' },
        outOfStock:     {
          $sum: { $cond: [{ $eq: ['$stockCount', 0] }, 1, 0] }
        },
        lowStock: {
          // Items with stock between 1 and 3 are "low stock"
          $sum: {
            $cond: [
              { $and: [
                { $gt: ['$stockCount', 0] },
                { $lte: ['$stockCount', 3] }
              ]},
              1, 0
            ]
          }
        },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  // Category-wise breakdown
  const categoryBreakdown = await Product.aggregate([
    {
      $group: {
        _id:        { metalType: '$metalType', category: '$category' },
        count:      { $sum: 1 },
        totalStock: { $sum: '$stockCount' },
      },
    },
    { $sort: { '_id.metalType': 1, '_id.category': 1 } },
  ]);

  res.status(200).json({
    success: true,
    data: {
      byMetal:    summary,
      byCategory: categoryBreakdown,
    },
  });
};


module.exports = {
  addProduct,
  getAllProducts,
  getProductById,
  updateProduct,
  updateStockCount,
  deleteProduct,
  toggleVisibility,
  getInventorySummary,
};