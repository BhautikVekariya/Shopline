const router = require('express').Router();
const crypto = require('crypto');
const Razorpay = require('razorpay');
const { Cart, Order, Product, User } = require('../models');
const { auth, allow } = require('../middleware');

const rzp = () => new Razorpay({ key_id: process.env.RAZORPAY_KEY_ID, key_secret: process.env.RAZORPAY_KEY_SECRET });
// total is ALWAYS computed from DB prices, never from the client
async function cartTotal(uid) {
  const cart = await Cart.findOne({ user: uid }).populate('items.product');
  const items = (cart?.items || []).filter((i) => i.product);
  return { items, total: items.reduce((s, i) => s + i.product.price * i.qty, 0) };
}

// 1) create Razorpay order
router.post('/pay/create', auth, allow('user'), async (req, res) => {
  const { items, total } = await cartTotal(req.user._id);
  if (!items.length) return res.status(400).json({ message: 'Cart is empty' });
  const order = await rzp().orders.create({ amount: Math.round(total * 100), currency: 'INR', receipt: 'r_' + Date.now() });
  res.json({ orderId: order.id, amount: order.amount, currency: order.currency, keyId: process.env.RAZORPAY_KEY_ID });
});

// 2) verify signature -> only then save order + clear cart
router.post('/pay/verify', auth, allow('user'), async (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
  const expected = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET).update(razorpay_order_id + '|' + razorpay_payment_id).digest('hex');
  if (expected !== razorpay_signature) return res.status(400).json({ message: 'Payment signature invalid' });
  if (await Order.exists({ razorpayPaymentId: razorpay_payment_id })) return res.status(409).json({ message: 'Already processed' });

  const { items, total } = await cartTotal(req.user._id);
  const rzOrder = await rzp().orders.fetch(razorpay_order_id);
  if (rzOrder.amount !== Math.round(total * 100)) return res.status(400).json({ message: 'Amount mismatch' });

  const order = await Order.create({
    user: req.user._id, total, razorpayOrderId: razorpay_order_id, razorpayPaymentId: razorpay_payment_id,
    items: items.map((i) => ({ product: i.product._id, name: i.product.name, image: i.product.image, price: i.product.price, qty: i.qty, seller: i.product.seller })),
  });
  await Cart.updateOne({ user: req.user._id }, { items: [] });
  res.status(201).json(order);
});

// Role-aware list: user=own, sales=orders containing their products (only their lines), admin=all
router.get('/', auth, async (req, res) => {
  const { role, _id } = req.user;
  const filter = role === 'admin' ? {} : role === 'sales' ? { 'items.seller': _id } : { user: _id };
  const orders = await Order.find(filter).populate('user', 'name email').sort('-createdAt').lean();
  if (role === 'sales') orders.forEach((o) => { o.items = o.items.filter((i) => String(i.seller) === String(_id)); o.total = o.items.reduce((s, i) => s + i.price * i.qty, 0); });
  res.json(orders);
});

router.put('/:id/status', auth, allow('admin'), async (req, res) => {
  if (!['paid', 'shipped', 'delivered'].includes(req.body.status)) return res.status(400).json({ message: 'Bad status' });
  res.json(await Order.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true }));
});

router.get('/stats', auth, allow('admin'), async (_, res) => {
  const [agg] = await Order.aggregate([{ $group: { _id: null, sales: { $sum: '$total' }, orders: { $sum: 1 } } }]);
  res.json({ totalSales: agg?.sales || 0, totalOrders: agg?.orders || 0, users: await User.countDocuments(), products: await Product.countDocuments() });
});
module.exports = router;
