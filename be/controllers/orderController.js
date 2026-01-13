const { sequelize, Order, OrderItem, Product, Cart, CartItem, User } = require('../models');

// Lấy tất cả đơn hàng
exports.getAllOrders = async (req, res) => {
  try {
    const orders = await Order.findAll({
      include: [
        {
          model: User,
          as: "user",
          attributes: ["id", "name", "email", "phone"],
        },
        {
          model: OrderItem,
          as: "items",
          include: [
            {
              model: Product,
              as: "product",
              attributes: ["id", "title", "thumbnail"],
            },
          ],
        },
      ],
      order: [["order_date", "DESC"]],
    });
    res.json({ success: true, data: orders });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Lấy đơn hàng theo ID
exports.getOrderById = async (req, res) => {
  try {
    const order = await Order.findByPk(req.params.id, {
      include: [
        {
          model: User,
          as: "user",
          attributes: ["id", "name", "email", "phone"],
        },
        {
          model: OrderItem,
          as: "items",
          include: [
            {
              model: Product,
              as: "product",
              attributes: ["id", "title", "price", "thumbnail"],
            },
          ],
        },
      ],
    });

    if (!order) {
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy đơn hàng" });
    }

    res.json({ success: true, data: order });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Tạo đơn hàng mới
exports.createOrder = async (req, res) => {
  const transaction = await sequelize.transaction(); // Bắt đầu giao dịch an toàn
  try {
    const {
      user_id,
      items, // Danh sách sản phẩm từ FE gửi lên
      shipping_info, // Object chứa thông tin giao hàng từ FE
      payment_method,
      note,
    } = req.body;

    // 1. Tính tổng tiền (Tính lại từ DB để bảo mật, tránh FE sửa giá)
    let total_amount = 0;
    const orderItemsData = [];

    for (const item of items) {
      const product = await Product.findByPk(
        item.product_id || item.product.id
      );
      if (!product) {
        throw new Error(`Sản phẩm ID ${item.product_id} không tồn tại`);
      }

      // Tính giá sau giảm giá
      const price = product.price * (1 - (product.discount || 0) / 100);
      const lineTotal = price * item.quantity;
      total_amount += lineTotal;

      // Chuẩn bị dữ liệu cho OrderItem
      orderItemsData.push({
        product_id: product.id,
        quantity: item.quantity,
        price_at_order: price, // Lưu giá tại thời điểm mua
      });
    }

    // Cộng thêm phí ship (ví dụ cố định 30k, hoặc lấy từ FE nếu logic phức tạp)
    const shipping_fee = 30000;
    total_amount += shipping_fee;

    // 2. Tạo Order (Map từ shipping_info sang các cột của bảng orders)
    const order = await Order.create(
      {
        user_id,
        order_date: new Date(),
        total_amount,
        status: "Pending",
        // Map dữ liệu phẳng
        receiver_name: shipping_info.fullName,
        shipping_phone: shipping_info.phone,
        shipping_address: shipping_info.address,
        shipping_city: shipping_info.city,
        shipping_district: shipping_info.district,
        payment_method,
        payment_status: "Unpaid",
        notes: note,
      },
      { transaction }
    );

    // 3. Tạo các OrderItem
    const itemsToCreate = orderItemsData.map((item) => ({
      ...item,
      order_id: order.id,
    }));
    await OrderItem.bulkCreate(itemsToCreate, { transaction });

    // 4. XÓA GIỎ HÀNG (Quan trọng)
    const cart = await Cart.findOne({ where: { user_id } });
    if (cart) {
      await CartItem.destroy({
        where: { cart_id: cart.id },
        transaction,
      });
    }

    // 5. Commit transaction (Lưu tất cả vào DB)
    await transaction.commit();

    // 6. Lấy lại đơn hàng đầy đủ để trả về Frontend
    const createdOrder = await Order.findByPk(order.id, {
      include: [
        {
          model: OrderItem,
          as: "items",
          include: [
            {
              model: Product,
              as: "product",
              attributes: ["id", "title", "thumbnail"],
            },
          ],
        },
      ],
    });

    res.status(201).json({ success: true, data: createdOrder });
  } catch (error) {
    // Nếu có lỗi, hoàn tác tất cả
    await transaction.rollback();
    console.error("Lỗi tạo đơn hàng:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Cập nhật trạng thái đơn hàng
exports.updateOrderStatus = async (req, res) => {
  try {
    const { status, payment_status } = req.body;

    const order = await Order.findByPk(req.params.id);

    if (!order) {
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy đơn hàng" });
    }

    await order.update({ status, payment_status });

    res.json({ success: true, data: order });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Lấy đơn hàng theo user
exports.getOrdersByUser = async (req, res) => {
  try {
    const orders = await Order.findAll({
      where: { user_id: req.params.userId },
      include: [
        {
          model: OrderItem,
          as: "items",
          include: [
            {
              model: Product,
              as: "product",
              attributes: ["id", "title", "thumbnail"],
            },
          ],
        },
      ],
      order: [["order_date", "DESC"]],
    });

    res.json({ success: true, data: orders });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
