const router = require('express').Router();
const { Product } = require('../models');
const { auth, allow } = require('../middleware');
const { upload, toCloudinary } = require('../cloud');

// PUBLIC: list + search + filter
router.get('/', async (req, res) => {
  const { q, category, minPrice, maxPrice } = req.query;
  const f = {};
  if (q) f.name = { $regex: q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
  if (category) f.category = category;
  if (minPrice || maxPrice) f.price = { ...(minPrice && { $gte: +minPrice }), ...(maxPrice && { $lte: +maxPrice }) };
  res.json(await Product.find(f).populate('seller', 'name').sort('-createdAt'));
});
router.get('/categories', async (_, res) => res.json(await Product.distinct('category')));

// Sales sees own products, admin sees all
router.get('/manage/list', auth, allow('admin', 'sales'), async (req, res) =>
  res.json(await Product.find(req.user.role === 'admin' ? {} : { seller: req.user._id }).populate('seller', 'name').sort('-createdAt')));

router.post('/', auth, allow('admin', 'sales'), upload.single('image'), async (req, res) => {
  const { name, description, price, category } = req.body;
  if (!name || !price || !category) return res.status(400).json({ message: 'Name, price, category required' });
  const image = req.file ? await toCloudinary(req.file.buffer) : '';
  res.status(201).json(await Product.create({ name, description, price, category, image, seller: req.user._id }));
});

// ownership check: admin can touch any, sales only own
async function owned(req, res, next) {
  const p = await Product.findById(req.params.id);
  if (!p) return res.status(404).json({ message: 'Product not found' });
  if (req.user.role !== 'admin' && String(p.seller) !== String(req.user._id)) return res.status(403).json({ message: 'Not your product' });
  req.product = p;
  next();
}
router.put('/:id', auth, allow('admin', 'sales'), owned, upload.single('image'), async (req, res) => {
  const { name, description, price, category } = req.body;
  Object.assign(req.product, { ...(name && { name }), ...(description !== undefined && { description }), ...(price && { price }), ...(category && { category }) });
  if (req.file) req.product.image = await toCloudinary(req.file.buffer);
  res.json(await req.product.save());
});
router.delete('/:id', auth, allow('admin', 'sales'), owned, async (req, res) => {
  await req.product.deleteOne();
  res.json({ ok: true });
});
module.exports = router;
