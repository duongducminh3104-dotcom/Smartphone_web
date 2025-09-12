const express = require('express');
const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');
const { protect, adminProtect } = require('../middleware/auth');
const { validate, orderSchemas } = require('../middleware/validation');
const logger = require('../utils/logger');

const router = express.Router();

// Create order from user's cart
// POST /api/orders
router.post('/', protect, validate(orderSchemas.create), async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const itemsPayload = req.body.items;

    // Populate product info for each cart item
    const items = [];
    for (const item of itemsPayload) {
      const product = await Product.findOne({ masp: item.ma });
      if (!product) continue;
      items.push({
        product: product._id,
        ma: product.masp,
        name: product.name,
        price: product.price,
        soluong: item.soluong,
        date: item.date || new Date()
      });
    }

    if (items.length === 0) {
      return res.status(400).json({ success: false, message: 'No valid items to create order' });
    }

    const order = await Order.create({
      user: user._id,
      items
    });

    // Clear cart after ordering
    user.products = [];
    await user.save();

    res.status(201).json({ success: true, data: order });
  } catch (error) {
    logger.error('Create order error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Get my orders
// GET /api/orders/my
router.get('/my', protect, async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, data: orders });
  } catch (error) {
    logger.error('Get my orders error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Admin: list all orders
// GET /api/orders
router.get('/', adminProtect, async (req, res) => {
  try {
    const orders = await Order.find().populate('user', 'username email').sort({ createdAt: -1 });
    res.json({ success: true, data: orders });
  } catch (error) {
    logger.error('List orders error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Admin: update order status
// PATCH /api/orders/:id/status
router.patch('/:id/status', adminProtect, validate(orderSchemas.updateStatus), async (req, res) => {
  try {
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { tinhTrang: req.body.tinhTrang },
      { new: true }
    );
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    res.json({ success: true, data: order });
  } catch (error) {
    logger.error('Update order status error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;







