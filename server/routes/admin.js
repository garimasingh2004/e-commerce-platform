const router = require('express').Router();
const {
  getAdminStats, createProduct, updateProduct, deleteProduct,
  getAllOrders, updateOrderStatus, getAllUsers,
} = require('../controllers/adminController');
const { protect, adminOnly } = require('../middleware/auth');

router.use(protect, adminOnly);

router.get('/stats',              getAdminStats);
router.post('/products',          createProduct);
router.put('/products/:id',       updateProduct);
router.delete('/products/:id',    deleteProduct);
router.get('/orders',             getAllOrders);
router.put('/orders/:id/status',  updateOrderStatus);
router.get('/users',              getAllUsers);

module.exports = router;
