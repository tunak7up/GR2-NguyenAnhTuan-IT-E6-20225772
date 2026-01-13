const jwt = require('jsonwebtoken');
const User = require('../models/userModel');
const dotenv = require('dotenv');
dotenv.config();

const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      token = req.headers.authorization.split(' ')[1];

      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Lấy thông tin user và vai trò (role) từ findById
      req.user = await User.findById(decoded.id);

      if (!req.user) {
        return res.status(401).json({ success: false, message: 'Token không hợp lệ, không tìm thấy người dùng' });
      }

      next();
    } catch (error) {
      console.error('Error in protect middleware:', error);
      res.status(401).json({ success: false, message: 'Token không hợp lệ hoặc đã hết hạn' });
    }
  }

  if (!token) {
    res.status(401).json({ success: false, message: 'Không tìm thấy token. Vui lòng đăng nhập.' });
  }
};

// Middleware kiểm tra quyền Admin (ROLE_ADMIN)
const admin = (req, res, next) => {
  // Vai trò ROLE_ADMIN trong database của bạn là id 9. 
  // Role name là ROLE_ADMIN (theo users_roles và roles join)
  if (req.user && req.user.role === 'ROLE_ADMIN') { 
    next();
  } else {
    res.status(403).json({ success: false, message: 'Bạn không có quyền truy cập (Chỉ Admin)' });
  }
};

module.exports = { protect, admin };