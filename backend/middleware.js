const jwt = require('jsonwebtoken');
const { User } = require('./models');

// Verifies JWT and loads the user from DB (role always comes from DB, never from the client)
exports.auth = async (req, res, next) => {
  try {
    const token = (req.headers.authorization || '').replace('Bearer ', '');
    const { id } = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(id).select('-password');
    if (!req.user) throw new Error();
    next();
  } catch {
    res.status(401).json({ message: 'Login required' });
  }
};

// Role guard: returns 403 for every role not listed
exports.allow = (...roles) => (req, res, next) =>
  roles.includes(req.user.role) ? next() : res.status(403).json({ message: 'Forbidden for role: ' + req.user.role });
