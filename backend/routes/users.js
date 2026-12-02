const router = require('express').Router();
const { User } = require('../models');
const { auth, allow } = require('../middleware');

router.use(auth, allow('admin'));
router.get('/', async (_, res) => res.json(await User.find().select('-password').sort('-createdAt')));
router.put('/:id/role', async (req, res) => {
  if (!['admin', 'sales', 'user'].includes(req.body.role)) return res.status(400).json({ message: 'Bad role' });
  if (req.params.id === String(req.user._id)) return res.status(400).json({ message: 'Cannot change your own role' });
  res.json(await User.findByIdAndUpdate(req.params.id, { role: req.body.role }, { new: true }).select('-password'));
});
router.delete('/:id', async (req, res) => {
  if (req.params.id === String(req.user._id)) return res.status(400).json({ message: 'Cannot delete yourself' });
  await User.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
});
module.exports = router;
