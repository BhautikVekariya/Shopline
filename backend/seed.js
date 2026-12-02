require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { User, Product } = require('./models');

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  await Promise.all([User.deleteMany({}), Product.deleteMany({})]);
  const h = (p) => bcrypt.hashSync(p, 10);
  const [, sales] = await User.create([
    { name: 'Admin', email: 'admin@example.com', password: h('Admin@123'), role: 'admin' },
    { name: 'Sales Sam', email: 'sales@example.com', password: h('Sales@123'), role: 'sales' },
    { name: 'Test User', email: 'user@example.com', password: h('User@123'), role: 'user' },
  ]);
  const img = (s) => `https://picsum.photos/seed/${s}/500/400`;
  await Product.create([
    ['Wireless Headphones', 'Over-ear, 30h battery', 2499, 'Electronics'], ['Smart Watch', 'Heart-rate + GPS', 3999, 'Electronics'],
    ['Running Shoes', 'Lightweight mesh', 1899, 'Fashion'], ['Denim Jacket', 'Classic fit', 1499, 'Fashion'],
    ['Steel Water Bottle', '1L insulated', 599, 'Home'], ['Desk Lamp', 'LED, 3 modes', 899, 'Home'],
    ['Yoga Mat', '6mm non-slip', 699, 'Sports'], ['Cricket Bat', 'English willow', 2999, 'Sports'],
  ].map(([name, description, price, category]) => ({ name, description, price, category, image: img(name.replace(/\s/g, '')), seller: sales._id })));
  console.log('Seeded'); process.exit(0);
})();
