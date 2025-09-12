const Joi = require('joi');

// Validation middleware factory
const validate = (schema) => {
  return (req, res, next) => {
    const { error } = schema.validate(req.body);
    
    if (error) {
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        details: error.details.map(detail => detail.message)
      });
    }
    
    next();
  };
};

// Product validation schemas
const productSchemas = {
  create: Joi.object({
    name: Joi.string().required().min(1).max(200),
    company: Joi.string().required().min(1).max(100),
    img: Joi.string().uri().required(),
    price: Joi.string().required().pattern(/^\d{1,3}(\.\d{3})*$/),
    star: Joi.number().min(0).max(5).default(0),
    rateCount: Joi.number().min(0).default(0),
    promo: Joi.object({
      name: Joi.string().valid('tragop', 'giamgia', 'giareonline', 'moiramat', '').default(''),
      value: Joi.string().default('0')
    }).default({ name: '', value: '0' }),
    detail: Joi.object({
      screen: Joi.string().required(),
      os: Joi.string().required(),
      camara: Joi.string().required(),
      camaraFront: Joi.string().required(),
      cpu: Joi.string().required(),
      ram: Joi.string().required(),
      rom: Joi.string().required(),
      microUSB: Joi.string().required(),
      battery: Joi.string().required()
    }).required(),
    masp: Joi.string().required().min(1).max(20)
  }),
  
  update: Joi.object({
    name: Joi.string().min(1).max(200),
    company: Joi.string().min(1).max(100),
    img: Joi.string().uri(),
    price: Joi.string().pattern(/^\d{1,3}(\.\d{3})*$/),
    star: Joi.number().min(0).max(5),
    rateCount: Joi.number().min(0),
    promo: Joi.object({
      name: Joi.string().valid('tragop', 'giamgia', 'giareonline', 'moiramat', ''),
      value: Joi.string()
    }),
    detail: Joi.object({
      screen: Joi.string(),
      os: Joi.string(),
      camara: Joi.string(),
      camaraFront: Joi.string(),
      cpu: Joi.string(),
      ram: Joi.string(),
      rom: Joi.string(),
      microUSB: Joi.string(),
      battery: Joi.string()
    }),
    masp: Joi.string().min(1).max(20)
  }).min(1)
};

// User validation schemas
const userSchemas = {
  register: Joi.object({
    username: Joi.string().alphanum().min(3).max(30).required(),
    password: Joi.string().min(6).required(),
    ho: Joi.string().min(1).max(50).required(),
    ten: Joi.string().min(1).max(50).required(),
    email: Joi.string().email().required()
  }),
  
  login: Joi.object({
    username: Joi.string().required(),
    password: Joi.string().required()
  }),
  
  update: Joi.object({
    ho: Joi.string().min(1).max(50),
    ten: Joi.string().min(1).max(50),
    email: Joi.string().email()
  }).min(1),
  
  changePassword: Joi.object({
    currentPassword: Joi.string().required(),
    newPassword: Joi.string().min(6).required()
  })
};

// Admin validation schemas
const adminSchemas = {
  create: Joi.object({
    username: Joi.string().alphanum().min(3).max(30).required(),
    password: Joi.string().min(6).required()
  }),
  
  login: Joi.object({
    username: Joi.string().required(),
    password: Joi.string().required()
  })
};

// Order validation schemas
const orderSchemas = {
  create: Joi.object({
    items: Joi.array().items(
      Joi.object({
        ma: Joi.string().required(),
        soluong: Joi.number().min(1).required(),
        date: Joi.date().default(Date.now)
      })
    ).min(1).required()
  }),
  
  updateStatus: Joi.object({
    tinhTrang: Joi.string().valid('Đang chờ xử lý', 'Đã xác nhận', 'Đang giao hàng', 'Đã giao hàng', 'Đã hủy').required()
  })
};

module.exports = {
  validate,
  productSchemas,
  userSchemas,
  adminSchemas,
  orderSchemas
};





