const { getRecommendations } = require('../services/ai/recommendationService');

exports.getRecommendations = async (req, res) => {
  try {
    const limit = Math.min(parseInt(req.query.limit) || 8, 20);
    const products = await getRecommendations(req.user.id, limit);
    res.json(products);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
