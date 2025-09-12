/*
  Migration script: loads products from DoAn_Web1/data/products.js into MongoDB
  Usage: npm run migrate
*/
const path = require('path');
const fs = require('fs');
const vm = require('vm');
const mongoose = require('mongoose');
require('dotenv').config();

const Product = require('../models/Product');

async function loadProductsFromFile() {
  const productsJsPath = path.resolve(__dirname, '../../DoAn_Web1/data/products.js');
  if (!fs.existsSync(productsJsPath)) {
    throw new Error(`products.js not found at ${productsJsPath}`);
  }
  const code = fs.readFileSync(productsJsPath, 'utf8');
  const context = { list_products: undefined }; // will be populated by evaluated code
  vm.createContext(context);
  vm.runInContext(code + '\nthis.list_products = list_products;', context);
  if (!Array.isArray(context.list_products)) {
    throw new Error('Unable to load list_products from products.js');
  }
  return context.list_products.map(p => ({
    name: p.name,
    company: p.company,
    img: p.img,
    price: p.price,
    star: p.star || 0,
    rateCount: p.rateCount || 0,
    promo: {
      name: p.promo?.name || '',
      value: p.promo?.value || '0'
    },
    detail: {
      screen: p.detail?.screen || '',
      os: p.detail?.os || '',
      camara: p.detail?.camara || '',
      camaraFront: p.detail?.camaraFront || '',
      cpu: p.detail?.cpu || '',
      ram: p.detail?.ram || '',
      rom: p.detail?.rom || '',
      microUSB: p.detail?.microUSB || '',
      battery: p.detail?.battery || ''
    },
    masp: p.masp
  }));
}

async function main() {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/ldd_phone_store';
  await mongoose.connect(uri, { useNewUrlParser: true, useUnifiedTopology: true });

  try {
    const products = await loadProductsFromFile();
    console.log(`Loaded ${products.length} products from products.js`);

    let created = 0, updated = 0;
    for (const prod of products) {
      const existing = await Product.findOne({ masp: prod.masp });
      if (existing) {
        await Product.updateOne({ _id: existing._id }, prod);
        updated++;
      } else {
        await Product.create(prod);
        created++;
      }
    }
    console.log(`Migration completed. Created: ${created}, Updated: ${updated}`);
  } catch (err) {
    console.error('Migration error:', err);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

main();







