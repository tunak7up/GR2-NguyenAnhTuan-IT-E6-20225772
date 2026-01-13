// routes/inventoryRoutes.js
const express = require('express');
const router = express.Router();
const inventoryController = require('../controllers/inventoryController');

// GET /api/inventory/ - Lấy toàn bộ tồn kho (cho trang Inventory.js)
router.get('/', inventoryController.getAllInventory);

// PUT /api/inventory/quick-update/:productId/:storeId - Cập nhật nhanh tồn kho
router.put('/quick-update/:productId/:storeId', inventoryController.updateInventoryQuantity);

module.exports = router;