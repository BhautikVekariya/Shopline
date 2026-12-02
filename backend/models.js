const { Schema, model } = require('mongoose');
const ref = (m) => ({ type: Schema.Types.ObjectId, ref: m });

const User = model('User', new Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['admin', 'sales', 'user'], default: 'user' },
}, { timestamps: true }));

const Product = model('Product', new Schema({
  name: { type: String, required: true },
  description: String,
  price: { type: Number, required: true, min: 0 },
  category: { type: String, required: true },
  image: String,            // Cloudinary URL only
  seller: { ...ref('User'), required: true },
}, { timestamps: true }));

const Cart = model('Cart', new Schema({
  user: { ...ref('User'), unique: true },
  items: [{ product: ref('Product'), qty: { type: Number, min: 1, default: 1 }, _id: false }],
}));

const Wishlist = model('Wishlist', new Schema({
  user: { ...ref('User'), unique: true },
  products: [ref('Product')],
}));

const Order = model('Order', new Schema({
  user: ref('User'),
  items: [{ product: ref('Product'), name: String, image: String, price: Number, qty: Number, seller: ref('User'), _id: false }],
  total: Number,
  status: { type: String, enum: ['paid', 'shipped', 'delivered'], default: 'paid' },
  razorpayOrderId: String,
  razorpayPaymentId: String,
}, { timestamps: true }));

module.exports = { User, Product, Cart, Wishlist, Order };
