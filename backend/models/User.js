const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

/**
 * @swagger
 * components:
 *   schemas:
 *     User:
 *       type: object
 *       required:
 *         - username
 *         - password
 *         - ho
 *         - ten
 *         - email
 *       properties:
 *         _id:
 *           type: string
 *           description: The auto-generated id of the user
 *         username:
 *           type: string
 *           description: The username
 *         password:
 *           type: string
 *           description: The hashed password
 *         ho:
 *           type: string
 *           description: The user's last name
 *         ten:
 *           type: string
 *           description: The user's first name
 *         email:
 *           type: string
 *           description: The user's email
 *         off:
 *           type: boolean
 *           description: Whether the user account is locked
 *         products:
 *           type: array
 *           items:
 *             type: object
 *             properties:
 *               ma:
 *                 type: string
 *               soluong:
 *                 type: number
 *               date:
 *                 type: string
 *                 format: date-time
 *           description: The user's cart items
 *         donhang:
 *           type: array
 *           items:
 *             type: object
 *             properties:
 *               items:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     ma:
 *                       type: string
 *                     soluong:
 *                       type: number
 *                     date:
 *                       type: string
 *                       format: date-time
 *               ngaymua:
 *                 type: string
 *                 format: date-time
 *               tinhTrang:
 *                 type: string
 *                 enum: [Đang chờ xử lý, Đã xác nhận, Đang giao hàng, Đã giao hàng, Đã hủy]
 *           description: The user's order history
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 */

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: [true, "Username is required"],
      unique: true,
      trim: true,
      minlength: [3, "Username must be at least 3 characters"],
      maxlength: [30, "Username cannot be more than 30 characters"],
      match: [
        /^[a-zA-Z0-9]+$/,
        "Username can only contain letters and numbers",
      ],
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [6, "Password must be at least 6 characters"],
      select: false, // Don't include password in queries by default
    },
    ho: {
      type: String,
      required: [true, "Last name is required"],
      trim: true,
      maxlength: [50, "Last name cannot be more than 50 characters"],
    },
    ten: {
      type: String,
      required: [true, "First name is required"],
      trim: true,
      maxlength: [50, "First name cannot be more than 50 characters"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      trim: true,
      lowercase: true,
      match: [
        /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
        "Please enter a valid email",
      ],
    },
    off: {
      type: Boolean,
      default: false,
    },
    products: [
      {
        ma: {
          type: String,
          required: true,
        },
        soluong: {
          type: Number,
          required: true,
          min: [1, "Quantity must be at least 1"],
        },
        date: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    donhang: [
      {
        items: [
          {
            ma: {
              type: String,
              required: true,
            },
            soluong: {
              type: Number,
              required: true,
              min: [1, "Quantity must be at least 1"],
            },
            date: {
              type: Date,
              default: Date.now,
            },
          },
        ],
        ngaymua: {
          type: Date,
          default: Date.now,
        },
        tinhTrang: {
          type: String,
          enum: [
            "Đang chờ xử lý",
            "Đã xác nhận",
            "Đang giao hàng",
            "Đã giao hàng",
            "Đã hủy",
          ],
          default: "Đang chờ xử lý",
        },
      },
    ],
  },
  {
    timestamps: true,
  }
);

// Index for better search performance
userSchema.index({ username: 1 });
userSchema.index({ email: 1 });

// Hash password before saving
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) {
    next();
  }

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare password method
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Get full name
userSchema.virtual("fullName").get(function () {
  return `${this.ho} ${this.ten}`;
});

// Get cart total items
userSchema.virtual("cartTotalItems").get(function () {
  return this.products.reduce((total, item) => total + item.soluong, 0);
});

// Ensure virtual fields are serialized
userSchema.set("toJSON", { virtuals: true });

// Static method to find user by username or email
userSchema.statics.findByUsernameOrEmail = function (identifier) {
  return this.findOne({
    $or: [{ username: identifier }, { email: identifier }],
  });
};

module.exports = mongoose.model("User", userSchema);



