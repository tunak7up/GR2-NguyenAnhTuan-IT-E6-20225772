const express = require('express');
const router = express.Router();
const storeController = require('../controllers/storeController');

// GET /api/stores - Lấy tất cả cửa hàng
router.get('/', storeController.getAllStores);

module.exports = router;