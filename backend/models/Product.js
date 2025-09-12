const mongoose = require("mongoose");

/**
 * @swagger
 * components:
 *   schemas:
 *     Product:
 *       type: object
 *       required:
 *         - name
 *         - company
 *         - img
 *         - price
 *         - detail
 *         - masp
 *       properties:
 *         _id:
 *           type: string
 *           description: The auto-generated id of the product
 *         name:
 *           type: string
 *           description: The product name
 *         company:
 *           type: string
 *           description: The product company/brand
 *         img:
 *           type: string
 *           description: The product image URL
 *         price:
 *           type: string
 *           description: The product price in VND format
 *         star:
 *           type: number
 *           minimum: 0
 *           maximum: 5
 *           description: The product rating
 *         rateCount:
 *           type: number
 *           minimum: 0
 *           description: The number of ratings
 *         promo:
 *           type: object
 *           properties:
 *             name:
 *               type: string
 *               enum: [tragop, giamgia, giareonline, moiramat, ""]
 *             value:
 *               type: string
 *         detail:
 *           type: object
 *           properties:
 *             screen:
 *               type: string
 *             os:
 *               type: string
 *             camara:
 *               type: string
 *             camaraFront:
 *               type: string
 *             cpu:
 *               type: string
 *             ram:
 *               type: string
 *             rom:
 *               type: string
 *             microUSB:
 *               type: string
 *             battery:
 *               type: string
 *         masp:
 *           type: string
 *           description: The product code
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 */

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Product name is required"],
      trim: true,
      maxlength: [200, "Product name cannot be more than 200 characters"],
    },
    company: {
      type: String,
      required: [true, "Company is required"],
      trim: true,
      maxlength: [100, "Company name cannot be more than 100 characters"],
    },
    img: {
      type: String,
      required: [true, "Product image is required"],
      validate: {
        validator: function (v) {
          return /^https?:\/\/.+/.test(v) || /^img\/.+/.test(v);
        },
        message: "Image must be a valid URL or local path",
      },
    },
    price: {
      type: String,
      required: [true, "Price is required"],
      validate: {
        validator: function (v) {
          return /^\d{1,3}(\.\d{3})*$/.test(v);
        },
        message: "Price must be in VND format (e.g., 1.000.000)",
      },
    },
    star: {
      type: Number,
      default: 0,
      min: [0, "Rating cannot be negative"],
      max: [5, "Rating cannot be more than 5"],
    },
    rateCount: {
      type: Number,
      default: 0,
      min: [0, "Rate count cannot be negative"],
    },
    promo: {
      name: {
        type: String,
        enum: ["tragop", "giamgia", "giareonline", "moiramat", ""],
        default: "",
      },
      value: {
        type: String,
        default: "0",
      },
    },
    detail: {
      screen: {
        type: String,
        required: [true, "Screen specification is required"],
      },
      os: {
        type: String,
        required: [true, "OS specification is required"],
      },
      camara: {
        type: String,
        required: [true, "Camera specification is required"],
      },
      camaraFront: {
        type: String,
        required: [false, "Front camera specification is required"],
      },
      cpu: {
        type: String,
        required: [false, "CPU specification is required"],
      },
      ram: {
        type: String,
        required: [false, "RAM specification is required"],
      },
      rom: {
        type: String,
        required: [false, "ROM specification is required"],
      },
      microUSB: {
        type: String,
        required: [false, "MicroUSB specification is required"],
      },
      battery: {
        type: String,
        required: [false, "Battery specification is required"],
      },
    },
    masp: {
      type: String,
      required: [true, "Product code is required"],
      unique: true,
      trim: true,
      maxlength: [20, "Product code cannot be more than 20 characters"],
    },
  },
  {
    timestamps: true,
  }
);

// Index for better search performance
productSchema.index({ name: "text", company: "text" });
productSchema.index({ company: 1 });
productSchema.index({ masp: 1 });

// Virtual for numeric price (for sorting and filtering)
productSchema.virtual("priceNumeric").get(function () {
  return parseInt(this.price.replace(/\./g, ""));
});

// Ensure virtual fields are serialized
productSchema.set("toJSON", { virtuals: true });

// Static method to get products by company
productSchema.statics.getByCompany = function (company) {
  return this.find({ company: new RegExp(company, "i") });
};

// Static method to get products by price range
productSchema.statics.getByPriceRange = function (minPrice, maxPrice) {
  return this.find({
    $expr: {
      $and: [
        {
          $gte: [
            {
              $toInt: {
                $replaceAll: { input: "$price", find: ".", replacement: "" },
              },
            },
            minPrice,
          ],
        },
        {
          $lte: [
            {
              $toInt: {
                $replaceAll: { input: "$price", find: ".", replacement: "" },
              },
            },
            maxPrice,
          ],
        },
      ],
    },
  });
};

module.exports = mongoose.model("Product", productSchema);



