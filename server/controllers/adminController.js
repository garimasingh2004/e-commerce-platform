const Product = require('../models/Product');
const Order = require('../models/Order');
const User = require('../models/User');

exports.getAdminStats = async (req, res) => {
  try {
    const [revenueResult, totalOrders, totalUsers, lowStock, recentOrders] = await Promise.all([
      Order.aggregate([{ $match: { status: { $in: ['paid', 'shipped', 'delivered'] } } },
                       { $group: { _id: null, total: { $sum: '$totalAmount' } } }]),
      Order.countDocuments(),
      User.countDocuments({ role: 'customer' }),
      Product.find({ stock: { $lte: 5 } }).select('name stock price'),
      Order.find().sort({ createdAt: -1 }).limit(5)
        .populate('user', 'name email')
        .select('totalAmount status createdAt'),
    ]);

    res.json({
      totalRevenue: revenueResult[0]?.total ?? 0,
      totalOrders,
      totalUsers,
      lowStock,
      recentOrders,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.createProduct = async (req, res) => {
  try {
    const product = await Product.create(req.body);
    res.status(201).json(product);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.updateProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json(product);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.deleteProduct = async (req, res) => {
  try {
    await Product.findByIdAndDelete(req.params.id);
    res.json({ message: 'Product deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getAllOrders = async (req, res) => {
  try {
    const { page = 1, limit = 20, status } = req.query;
    const query = status ? { status } : {};
    const [orders, total] = await Promise.all([
      Order.find(query).populate('user', 'name email').sort({ createdAt: -1 })
        .skip((+page - 1) * +limit).limit(+limit),
      Order.countDocuments(query),
    ]);
    res.json({ orders, total });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status, ...(status === 'delivered' && { deliveredAt: new Date() }) },
      { new: true }
    );
    if (!order) return res.status(404).json({ message: 'Order not found' });
    res.json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password -refreshToken').sort({ createdAt: -1 });
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
