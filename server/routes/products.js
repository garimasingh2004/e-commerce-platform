const router = require('express').Router();
const { getProducts, getProductById, getCategories, createReview } = require('../controllers/productController');
const { protect } = require('../middleware/auth');

router.get('/',              getProducts);
router.get('/categories',    getCategories);
router.get('/:id',           getProductById);
router.post('/:id/reviews',  protect, createReview);

module.exports = router;
