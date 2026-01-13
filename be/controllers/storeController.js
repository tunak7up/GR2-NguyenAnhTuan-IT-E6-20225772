const { Store } = require('../models'); // Lấy Store từ models/index.js

// Lấy tất cả cửa hàng
exports.getAllStores = async (req, res) => {
  try {
    const stores = await Store.findAll();
    res.json({ success: true, data: stores });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};