const mongoose = require('mongoose');

/**
 * @swagger
 * components:
 *   schemas:
 *     Order:
 *       type: object
 *       required:
 *         - user
 *         - items
 *       properties:
 *         _id:
 *           type: string
 *           description: The auto-generated id of the order
 *         user:
 *           type: string
 *           description: The user ID who placed the order
 *         items:
 *           type: array
 *           items:
 *             type: object
 *             properties:
 *               product:
 *                 type: string
 *                 description: The product ID
 *               ma:
 *                 type: string
 *                 description: The product code
 *               name:
 *                 type: string
 *                 description: The product name
 *               price:
 *                 type: string
 *                 description: The product price at time of order
 *               soluong:
 *                 type: number
 *                 description: The quantity ordered
 *               date:
 *                 type: string
 *                 format: date-time
 *         ngaymua:
 *           type: string
 *           format: date-time
 *           description: The order date
 *         tinhTrang:
 *           type: string
 *           enum: [Đang chờ xử lý, Đã xác nhận, Đang giao hàng, Đã giao hàng, Đã hủy]
 *           description: The order status
 *         totalAmount:
 *           type: number
 *           description: The total order amount
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 */

const orderSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User is required']
  },
  items: [{
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true
    },
    ma: {
      type: String,
      required: true
    },
    name: {
      type: String,
      required: true
    },
    price: {
      type: String,
      required: true
    },
    soluong: {
      type: Number,
      required: true,
      min: [1, 'Quantity must be at least 1']
    },
    date: {
      type: Date,
      default: Date.now
    }
  }],
  ngaymua: {
    type: Date,
    default: Date.now
  },
  tinhTrang: {
    type: String,
    enum: ['Đang chờ xử lý', 'Đã xác nhận', 'Đang giao hàng', 'Đã giao hàng', 'Đã hủy'],
    default: 'Đang chờ xử lý'
  },
  totalAmount: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// Index for better query performance
orderSchema.index({ user: 1 });
orderSchema.index({ tinhTrang: 1 });
orderSchema.index({ ngaymua: -1 });

// Calculate total amount before saving
orderSchema.pre('save', function(next) {
  this.totalAmount = this.items.reduce((total, item) => {
    const price = parseInt(item.price.replace(/\./g, ''));
    return total + (price * item.soluong);
  }, 0);
  next();
});

// Virtual for formatted total amount
orderSchema.virtual('formattedTotalAmount').get(function() {
  return this.totalAmount.toLocaleString('vi-VN');
});

// Ensure virtual fields are serialized
orderSchema.set('toJSON', { virtuals: true });

// Static method to get orders by user
orderSchema.statics.getByUser = function(userId) {
  return this.find({ user: userId }).populate('items.product', 'name company img');
};

// Static method to get orders by status
orderSchema.statics.getByStatus = function(status) {
  return this.find({ tinhTrang: status }).populate('user', 'username ho ten email').populate('items.product', 'name company img');
};

// Static method to get order statistics
orderSchema.statics.getStats = function() {
  return this.aggregate([
    {
      $group: {
        _id: '$tinhTrang',
        count: { $sum: 1 },
        totalAmount: { $sum: '$totalAmount' }
      }
    }
  ]);
};

module.exports = mongoose.model('Order', orderSchema);





