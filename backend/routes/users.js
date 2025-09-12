const express = require('express');
const User = require('../models/User');
const Product = require('../models/Product');
const { protect, adminProtect } = require('../middleware/auth');
const { validate, userSchemas } = require('../middleware/validation');
const logger = require('../utils/logger');

const router = express.Router();

// GET /api/users (admin)
router.get('/', adminProtect, async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json({ success: true, data: users });
  } catch (error) {
    logger.error('List users error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// GET /api/users/:id (admin or self)
router.get('/:id', protect, async (req, res) => {
  try {
    if (req.user._id.toString() !== req.params.id && !req.admin) {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }
    const user = await User.findById(req.params.id).select('-password');
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, data: user });
  } catch (error) {
    res.status(404).json({ success: false, message: 'User not found' });
  }
});

// PUT /api/users/:id (self)
router.put('/:id', protect, validate(userSchemas.update), async (req, res) => {
  try {
    if (req.user._id.toString() !== req.params.id) {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }
    const user = await User.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true }).select('-password');
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, data: user });
  } catch (error) {
    logger.error('Update user error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// PATCH /api/users/:id/lock (admin)
router.patch('/:id/lock', adminProtect, async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, { off: true }, { new: true });
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, data: user });
  } catch (error) {
    logger.error('Lock user error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// PATCH /api/users/:id/unlock (admin)
router.patch('/:id/unlock', adminProtect, async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, { off: false }, { new: true });
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, data: user });
  } catch (error) {
    logger.error('Unlock user error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// CART endpoints similar to localStorage logic

// GET /api/users/:id/cart
router.get('/:id/cart', protect, async (req, res) => {
  try {
    if (req.user._id.toString() !== req.params.id) {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }
    const user = await User.findById(req.params.id);
    res.json({ success: true, data: user.products || [] });
  } catch (error) {
    logger.error('Get cart error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// POST /api/users/:id/cart { ma, soluong }
router.post('/:id/cart', protect, async (req, res) => {
  try {
    if (req.user._id.toString() !== req.params.id) {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }
    const { ma, soluong = 1 } = req.body;
    if (!ma) return res.status(400).json({ success: false, message: 'Missing product code (ma)' });

    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    const index = user.products.findIndex(p => p.ma === ma);
    if (index >= 0) {
      user.products[index].soluong += soluong;
    } else {
      user.products.push({ ma, soluong });
    }
    await user.save();
    res.status(201).json({ success: true, data: user.products });
  } catch (error) {
    logger.error('Add to cart error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// PUT /api/users/:id/cart { ma, soluong }
router.put('/:id/cart', protect, async (req, res) => {
  try {
    if (req.user._id.toString() !== req.params.id) {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }
    const { ma, soluong } = req.body;
    if (!ma || typeof soluong !== 'number') return res.status(400).json({ success: false, message: 'Missing ma or soluong' });

    const user = await User.findById(req.params.id);
    const index = user.products.findIndex(p => p.ma === ma);
    if (index === -1) return res.status(404).json({ success: false, message: 'Item not in cart' });
    if (soluong <= 0) user.products.splice(index, 1);
    else user.products[index].soluong = soluong;
    await user.save();
    res.json({ success: true, data: user.products });
  } catch (error) {
    logger.error('Update cart error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// DELETE /api/users/:id/cart/:ma
router.delete('/:id/cart/:ma', protect, async (req, res) => {
  try {
    if (req.user._id.toString() !== req.params.id) {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }
    const user = await User.findById(req.params.id);
    user.products = user.products.filter(p => p.ma !== req.params.ma);
    await user.save();
    res.json({ success: true, data: user.products });
  } catch (error) {
    logger.error('Remove from cart error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;







