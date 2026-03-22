const Order = require('../../models/Order');
const Product = require('../../models/Product');
const { getEmbedding } = require('./embeddingService');

const cosineSimilarity = (a, b) => {
  const dot  = a.reduce((sum, ai, i) => sum + ai * b[i], 0);
  const magA = Math.sqrt(a.reduce((sum, ai) => sum + ai * ai, 0));
  const magB = Math.sqrt(b.reduce((sum, bi) => sum + bi * bi, 0));
  return magA && magB ? dot / (magA * magB) : 0;
};

const getUserPreferenceVector = async (userId) => {
  const orders = await Order.find({ user: userId, status: { $in: ['paid', 'delivered'] } })
    .populate('items.product', 'name description category brand')
    .sort({ createdAt: -1 })
    .limit(20);

  const texts = orders
    .flatMap((o) => o.items.map((i) => i.product
      ? `${i.product.name} ${i.product.description} ${i.product.category}`
      : ''))
    .filter(Boolean);

  if (!texts.length) return null;
  return getEmbedding(texts.join(' ').slice(0, 8000));
};

const getTrendingProducts = async (limit) => {
  const trending = await Order.aggregate([
    { $match: { status: { $in: ['paid', 'delivered'] } } },
    { $unwind: '$items' },
    { $group: { _id: '$items.product', count: { $sum: '$items.quantity' } } },
    { $sort: { count: -1 } },
    { $limit: limit },
  ]);
  return Product.find({ _id: { $in: trending.map((t) => t._id) }, stock: { $gt: 0 } })
    .select('-embedding');
};

const getRecommendations = async (userId, limit = 8) => {
  const [userVector, allProducts, purchasedIds] = await Promise.all([
    getUserPreferenceVector(userId),
    Product.find({ stock: { $gt: 0 } }).select('name embedding'),
    Order.find({ user: userId }).distinct('items.product'),
  ]);

  // Cold start — no purchase history
  if (!userVector) return getTrendingProducts(limit);

  const purchasedSet = new Set(purchasedIds.map(String));

  const scored = allProducts
    .filter((p) => p.embedding?.length && !purchasedSet.has(String(p._id)))
    .map((p) => ({ id: p._id, score: cosineSimilarity(userVector, p.embedding) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);

  if (!scored.length) return getTrendingProducts(limit);

  const recommended = await Product.find({ _id: { $in: scored.map((s) => s.id) } })
    .select('-embedding');

  // Preserve similarity order
  const idOrder = scored.map((s) => String(s.id));
  return recommended.sort((a, b) => idOrder.indexOf(String(a._id)) - idOrder.indexOf(String(b._id)));
};

module.exports = { getRecommendations };
