const router = require('express').Router();
const { getCart, addToCart, updateCartItem, clearCart } = require('../controllers/cartController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.get('/',                       getCart);
router.post('/',                      addToCart);
router.put('/:productId',             updateCartItem);
router.delete('/',                    clearCart);

module.exports = router;
