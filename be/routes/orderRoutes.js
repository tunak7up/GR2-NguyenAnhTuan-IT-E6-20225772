const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');

// 1. Tạo đơn hàng mới (POST /api/orders)
router.post('/', orderController.createOrder);

// 2. Lấy tất cả đơn hàng cho Admin (GET /api/orders)
router.get('/', orderController.getAllOrders);

// 3. Lấy đơn hàng của 1 user cụ thể (GET /api/orders/user/:userId)
router.get('/user/:userId', orderController.getOrdersByUser);

// 4. Lấy chi tiết 1 đơn hàng (GET /api/orders/:id)
router.get('/:id', orderController.getOrderById);

// 5. Cập nhật trạng thái đơn hàng (PUT /api/orders/:id)
// --> ĐÂY LÀ ROUTE BẠN ĐANG THIẾU GÂY RA LỖI 404
router.put('/:id', orderController.updateOrderStatus);

module.exports = router;