const express = require('express');
const Product = require('../models/Product');
const { protect, adminProtect, optionalAuth } = require('../middleware/auth');
const { validate, productSchemas } = require('../middleware/validation');
const logger = require('../utils/logger');

const router = express.Router();

// GET /api/products - list with search, filter, pagination
router.get('/', optionalAuth, async (req, res) => {
  try {
    const {
      page = 1,
      limit = 12,
      q,
      company,
      sort = 'newest',
      minPrice,
      maxPrice
    } = req.query;

    const query = {};

    if (q) {
      query.$text = { $search: q };
    }
    if (company) {
      query.company = new RegExp(company, 'i');
    }
    if (minPrice || maxPrice) {
      // price stored as formatted string; filter via $expr to parse
      const andConds = [];
      if (minPrice) {
        andConds.push({
          $gte: [
            { $toInt: { $replaceAll: { input: '$price', find: '.', replacement: '' } } },
            parseInt(minPrice, 10)
          ]
        });
      }
      if (maxPrice) {
        andConds.push({
          $lte: [
            { $toInt: { $replaceAll: { input: '$price', find: '.', replacement: '' } } },
            parseInt(maxPrice, 10)
          ]
        });
      }
      query.$expr = { $and: andConds };
    }

    let sortObj = { createdAt: -1 };
    if (sort === 'price_asc') sortObj = { priceNumeric: 1 };
    if (sort === 'price_desc') sortObj = { priceNumeric: -1 };
    if (sort === 'popular') sortObj = { star: -1, rateCount: -1 };

    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);

    const [items, total] = await Promise.all([
      Product.find(query)
        .sort(sortObj)
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum),
      Product.countDocuments(query)
    ]);

    res.json({
      success: true,
      data: items,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum)
      }
    });
  } catch (error) {
    logger.error('List products error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// GET /api/products/:id
router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    res.json({ success: true, data: product });
  } catch (error) {
    res.status(404).json({ success: false, message: 'Product not found' });
  }
});

// POST /api/products
router.post('/', adminProtect, validate(productSchemas.create), async (req, res) => {
  try {
    const exists = await Product.findOne({ masp: req.body.masp });
    if (exists) return res.status(400).json({ success: false, message: 'Mã sản phẩm đã tồn tại' });
    const product = await Product.create(req.body);
    res.status(201).json({ success: true, data: product });
  } catch (error) {
    logger.error('Create product error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// PUT /api/products/:id
router.put('/:id', adminProtect, validate(productSchemas.update), async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    res.json({ success: true, data: product });
  } catch (error) {
    logger.error('Update product error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// DELETE /api/products/:id
router.delete('/:id', adminProtect, async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    res.json({ success: true, message: 'Product deleted' });
  } catch (error) {
    logger.error('Delete product error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;







