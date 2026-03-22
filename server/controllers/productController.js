const Product = require('../models/Product');

exports.getProducts = async (req, res) => {
  try {
    const { search, category, minPrice, maxPrice, sort, page = 1, limit = 12, featured } = req.query;

    const query = {};
    if (search)   query.$text = { $search: search };
    if (category) query.category = category;
    if (featured) query.featured = true;
    if (minPrice || maxPrice)
      query.price = {
        ...(minPrice && { $gte: +minPrice }),
        ...(maxPrice && { $lte: +maxPrice }),
      };

    const sortMap = {
      'price-asc':  { price: 1 },
      'price-desc': { price: -1 },
      newest:       { createdAt: -1 },
      rating:       { ratings: -1 },
    };

    const [products, total] = await Promise.all([
      Product.find(query)
        .select('-embedding')
        .sort(sortMap[sort] || { createdAt: -1 })
        .skip((+page - 1) * +limit)
        .limit(+limit),
      Product.countDocuments(query),
    ]);

    res.json({ products, total, page: +page, pages: Math.ceil(total / +limit) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
      .select('-embedding')
      .populate('reviews.user', 'name avatar');
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json(product);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getCategories = async (req, res) => {
  const categories = await Product.distinct('category');
  res.json(categories);
};

exports.createReview = async (req, res) => {
  try {
    const { rating, comment } = req.body;
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });

    const alreadyReviewed = product.reviews.find(
      (r) => r.user.toString() === req.user.id
    );
    if (alreadyReviewed) return res.status(400).json({ message: 'Already reviewed' });

    product.reviews.push({ user: req.user.id, name: req.user.name, rating, comment });
    product.numReviews = product.reviews.length;
    product.ratings = product.reviews.reduce((acc, r) => acc + r.rating, 0) / product.reviews.length;
    await product.save();

    res.status(201).json({ message: 'Review added' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
