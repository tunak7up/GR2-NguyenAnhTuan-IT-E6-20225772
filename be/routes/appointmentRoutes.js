const express = require('express');
const router = express.Router();
const appointmentController = require('../controllers/appointmentController');
const { protect, admin } = require('../middleware/authMiddleware');

// Chỉ user đã đăng nhập mới được đặt lịch và lấy lịch sử của mình
router.post('/', protect, appointmentController.createAppointment);
router.get('/my-appointments', protect, appointmentController.getUserAppointments);

// Admin thao tác
router.get('/', protect, admin, appointmentController.getAllAppointments);
router.put('/:id', protect, admin, appointmentController.updateAppointment);

module.exports = router;
