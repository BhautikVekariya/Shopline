const router = require('express').Router();
const { Cart, Product } = require('../models');
const { auth, allow } = require('../middleware');

router.use(auth, allow('user'));
const load = async (uid) => Cart.findOneAndUpdate({ user: uid }, {}, { upsert: true, new: true, setDefaultsOnInsert: true });
const send = async (cart, res) => res.json((await cart.populate('items.product')).items.filter((i) => i.product));

router.get('/', async (req, res) => send(await load(req.user._id), res));
router.post('/', async (req, res) => {
  const { productId, qty = 1 } = req.body;
  if (!(await Product.exists({ _id: productId }))) return res.status(404).json({ message: 'Product not found' });
  const cart = await load(req.user._id);
  const it = cart.items.find((i) => String(i.product) === productId);
  it ? (it.qty += +qty) : cart.items.push({ product: productId, qty: +qty });
  await cart.save();
  send(cart, res);
});
router.put('/:productId', async (req, res) => {
  const cart = await load(req.user._id);
  const it = cart.items.find((i) => String(i.product) === req.params.productId);
  if (it) it.qty = Math.max(1, +req.body.qty);
  await cart.save();
  send(cart, res);
});
router.delete('/:productId', async (req, res) => {
  const cart = await load(req.user._id);
  cart.items = cart.items.filter((i) => String(i.product) !== req.params.productId);
  await cart.save();
  send(cart, res);
});
module.exports = router;
