import React, { useState, useEffect, useMemo } from "react";
import axios from "axios";
import EditProductModal from "../components/EditProductModal";

const API_URL = "http://localhost:3000/api";

// === Component con: Quản lý 1 dòng sản phẩm ===
// Tách ra cho dễ quản lý state
const ProductInventoryRow = ({ product, stores, onEditProduct }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [editingStock, setEditingStock] = useState({}); // { storeId: 1, quantity: 15 }

  // Tính tổng kho
  const totalStock = useMemo(() => {
    return product.inventories.reduce((sum, item) => sum + item.quantity, 0);
  }, [product.inventories]);

  // Lấy trạng thái kho
  const getStatus = () => {
    if (totalStock === 0) return { text: "Hết hàng", class: "out-of-stock" };
    if (totalStock <= 10) return { text: "Sắp hết", class: "low-stock" };
    return { text: "Còn hàng", class: "in-stock" };
  };
  const status = getStatus();

  // Tìm số lượng của kho, trả về 0 nếu không có
  const getStockForStore = (storeId) => {
    const inventoryItem = product.inventories.find(
      (inv) => inv.store_id === storeId
    );
    return inventoryItem ? inventoryItem.quantity : 0;
  };

  // Xử lý khi bấm nút "Chỉnh sửa"
  const handleEditClick = (storeId, currentQuantity) => {
    setEditingStock({ storeId: storeId, quantity: currentQuantity });
  };

  // Xử lý khi thay đổi input
  const handleQuantityChange = (e) => {
    setEditingStock((prev) => ({ ...prev, quantity: e.target.value }));
  };

  // Xử lý khi bấm Enter (Lưu)
  const handleSaveStock = async (e) => {
    if (e.key === "Enter" || e.type === "blur") {
      const { storeId, quantity } = editingStock;
      const numericQuantity = parseInt(quantity);

      if (isNaN(numericQuantity) || numericQuantity < 0) {
        alert("Số lượng không hợp lệ");
        // Reset lại
        setEditingStock({});
        return;
      }

      try {
        // Gọi API PUT (dựa trên inventoryRoutes.js)
        await axios.put(
          `${API_URL}/inventory/quick-update/${product.id}/${storeId}`,
          {
            quantity: numericQuantity,
          }
        );

        // TODO: Cập nhật state ở component cha (InventoryPage)
        // Đây là cách đơn giản:
        const invIndex = product.inventories.findIndex(
          (inv) => inv.store_id === storeId
        );
        if (invIndex > -1) {
          product.inventories[invIndex].quantity = numericQuantity;
        } else {
          product.inventories.push({
            product_id: product.id,
            store_id: storeId,
            quantity: numericQuantity,
            store: stores.find((s) => s.id === storeId),
          });
        }

        alert("Cập nhật thành công!");
      } catch (err) {
        console.error("Lỗi cập nhật kho:", err);
        alert("Lỗi! Không thể cập nhật kho.");
      } finally {
        setEditingStock({}); // Đóng input
      }
    }
  };

  return (
    <tr>
      <td>{product.id}</td> {/* Hoặc SKU nếu có */}
      <td>
        <div className="product-info">
          <div className="product-name">
            {product.title}
            <button
              className="btn-edit-details"
              onClick={() => onEditProduct(product)}
              title="Chỉnh sửa thông tin"
              style={{ marginLeft: "10px" }}
            >
              <i
                style={{
                  cursor: "pointer",
                  color: "#646cff",
                }}
                className="fas fa-edit"
              ></i>
            </button>
          </div>
          <div className="product-category">{product.category?.name}</div>
        </div>
      </td>
      <td>
        <div className="store-inventory">
          <div
            className="store-summary"
            data-expanded={isExpanded}
            onClick={() => setIsExpanded(!isExpanded)}
          >
            <span className="store-count">{stores.length} kho</span>
            <button className="btn-toggle">
              <i
                className={`fas ${
                  isExpanded ? "fa-chevron-up" : "fa-chevron-down"
                }`}
              ></i>
            </button>
          </div>
          {/* === Danh sách kho chi tiết (hiện khi expand) === */}
          {isExpanded && (
            <div className="store-list" style={{ display: "block" }}>
              {stores.map((store) => {
                const currentQuantity = getStockForStore(store.id);
                const isEditingThis = editingStock.storeId === store.id;

                return (
                  <div className="store-item" key={store.id}>
                    <span className="store-name">{store.name}</span>
                    <div className="stock-quantity">
                      {isEditingThis ? (
                        <input
                          type="number"
                          value={editingStock.quantity}
                          onChange={handleQuantityChange}
                          onKeyDown={handleSaveStock}
                          onBlur={handleSaveStock} // Lưu khi click ra ngoài
                          autoFocus
                          style={{ width: "60px" }}
                        />
                      ) : (
                        <>
                          <span className="quantity">{currentQuantity}</span>
                          <button
                            className="btn-adjust"
                            onClick={() =>
                              handleEditClick(store.id, currentQuantity)
                            }
                          >
                            {/* <i className="fas fa-edit"></i> */}
                            <i
                              style={{ color: "red" }}
                              className="fa-solid fa-pen-to-square"
                            ></i>
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </td>
      <td>{totalStock}</td>
      <td>
        <span className={`status-badge ${status.class}`}>{status.text}</span>
      </td>
      {/* <td>
        <button className="btn-transfer">
          <i className="fas fa-exchange-alt"></i> Điều chuyển
        </button>
      </td> */}
    </tr>
  );
};

// === Component Cha: Trang Quản lý Kho ===
function InventoryPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // States cho bộ lọc
  const [filterSearch, setFilterSearch] = useState("");
  const [filterCategory, setFilterCategory] = useState("all");
  const [filterStore, setFilterStore] = useState("all");

  // State edit modal
  const [editingProduct, setEditingProduct] = useState(null);

  // Tải tất cả dữ liệu ban đầu
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        // Gọi 3 API song song
        const [productRes, categoryRes, storeRes] = await Promise.all([
          axios.get(`${API_URL}/products`), // Lấy products (đã có inventory)
          axios.get(`${API_URL}/categories`), // Lấy categories (cho filter)
          axios.get(`${API_URL}/stores`), // Lấy stores (cho filter)
        ]);

        if (productRes.data.success) setProducts(productRes.data.data);
        if (categoryRes.data.success) setCategories(categoryRes.data.data);
        if (storeRes.data.success) setStores(storeRes.data.data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Lọc danh sách sản phẩm (client-side)
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      // 1. Lọc theo search
      const matchesSearch = p.title
        .toLowerCase()
        .includes(filterSearch.toLowerCase());

      // 2. Lọc theo category
      const matchesCategory =
        filterCategory === "all" || p.category_id === parseInt(filterCategory);

      // 3. Lọc theo store (Sản phẩm có tồn kho > 0 tại store đã chọn)
      const matchesStore =
        filterStore === "all" ||
        p.inventories.some(
          (inv) => inv.store_id === parseInt(filterStore) && inv.quantity > 0
        );

      return matchesSearch && matchesCategory && matchesStore;
    });
  }, [products, filterSearch, filterCategory, filterStore]);

  const handleEditProductClick = (product) => {
    setEditingProduct(product);
  };

  const handleSaveProduct = async (updatedProduct) => {
    try {
      await axios.put(
        `${API_URL}/products/${updatedProduct.id}`,
        updatedProduct
      );

      // Cập nhật danh sách local
      setProducts((prevProducts) =>
        prevProducts.map((p) =>
          p.id === updatedProduct.id ? { ...p, ...updatedProduct } : p
        )
      );

      alert("Cập nhật thông tin sản phẩm thành công!");
      setEditingProduct(null);
    } catch (err) {
      console.error("Lỗi cập nhật sản phẩm:", err);
      alert(
        "Lỗi khi cập nhật sản phẩm: " +
          (err.response?.data?.message || err.message)
      );
    }
  };

  if (loading)
    return (
      <div className="container">
        <p>Đang tải dữ liệu kho...</p>
      </div>
    );
  if (error)
    return (
      <div className="container">
        <p>Lỗi: {error}</p>
      </div>
    );

  return (
    <div className="container">
      <div className="page-header">
        <h1>
          <i className="fas fa-boxes"></i> Quản Lý Kho Hàng
        </h1>
        <div className="header-actions">
          <div className="search-box">
            <input
              type="text"
              placeholder="Tìm kiếm sản phẩm..."
              value={filterSearch}
              onChange={(e) => setFilterSearch(e.target.value)}
            />
            <button>
              <i className="fas fa-search"></i>
            </button>
          </div>
          <div className="filter-dropdown">
            <select
              id="category-filter"
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
            >
              <option value="all">Tất cả danh mục</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>
          <div className="store-filter">
            <select
              id="store-filter"
              value={filterStore}
              onChange={(e) => setFilterStore(e.target.value)}
            >
              <option value="all">Tất cả cơ sở</option>
              {stores.map((store) => (
                <option key={store.id} value={store.id}>
                  {store.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Phần Summary (giữ nguyên HTML) */}
      <div className="inventory-summary">
        <div className="summary-card">
          <h3>Tổng Sản Phẩm</h3>
          <p className="summary-number">{products.length}</p>
        </div>
      </div>

      {/* Bảng Inventory */}
      <div className="inventory-table-container">
        <table className="inventory-table">
          <thead>
            <tr>
              <th>Mã SP</th>
              <th>Sản phẩm</th>
              <th>Kho hàng</th>
              <th>Tổng cộng</th>
              <th>Trạng thái</th>
              {/* <th>Thao tác</th> */}
            </tr>
          </thead>
          <tbody>
            {filteredProducts.map((product) => (
              <ProductInventoryRow
                key={product.id}
                product={product}
                stores={stores} // Truyền danh sách stores xuống
                onEditProduct={handleEditProductClick}
              />
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination (chưa làm logic) */}
      <div className="pagination"> </div>

      <EditProductModal
        product={editingProduct}
        categories={categories}
        isOpen={!!editingProduct}
        onClose={() => setEditingProduct(null)}
        onSave={handleSaveProduct}
      />
    </div>
  );
}

export default InventoryPage;
