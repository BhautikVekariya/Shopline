const router = require('express').Router();
const { Wishlist } = require('../models');
const { auth, allow } = require('../middleware');

router.use(auth, allow('user'));
const load = (uid) => Wishlist.findOneAndUpdate({ user: uid }, {}, { upsert: true, new: true, setDefaultsOnInsert: true });
const send = async (w, res) => res.json((await w.populate('products')).products.filter(Boolean));

router.get('/', async (req, res) => send(await load(req.user._id), res));
router.post('/:productId', async (req, res) => {
  const w = await load(req.user._id);
  if (!w.products.some((p) => String(p) === req.params.productId)) w.products.push(req.params.productId);
  await w.save();
  send(w, res);
});
router.delete('/:productId', async (req, res) => {
  const w = await load(req.user._id);
  w.products = w.products.filter((p) => String(p) !== req.params.productId);
  await w.save();
  send(w, res);
});
module.exports = router;
