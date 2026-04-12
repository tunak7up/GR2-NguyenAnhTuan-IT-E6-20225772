import React from "react";
import { NavLink, Link } from "react-router-dom";

function AdminHeader() {
  return (
    <header>
      <div className="container">
        <div className="navbar">
          <div className="logo">
            <Link to="/admin">
              <i className="fas fa-laptop-code"></i> Tech<span>Zone</span>
            </Link>
          </div>
          <nav className="nav-links">
            {/* Sử dụng NavLink để có class 'active' */}
            <NavLink to="/">Trang chủ</NavLink>
            <NavLink to="/admin/orders">Quản lý đơn hàng</NavLink>
            <NavLink to="/admin/inventory">Quản lý kho</NavLink>
            <NavLink to="/admin/products/new">Tạo sản phẩm</NavLink>
            <NavLink to="/admin/services">Quản lý dịch vụ</NavLink>
            <NavLink to="/admin/services/new">Tạo dịch vụ</NavLink>
            <NavLink to="/admin/appointments">Quản lý Đặt lịch</NavLink>
            <NavLink to="/admin/users">Phân quyền</NavLink>
          </nav>
          <div className="nav-icons">
            <div className="user-dropdown">
              <button className="user-btn">
                <i className="fas fa-user-circle"></i> Quản trị{" "}
                <i className="fas fa-caret-down"></i>
              </button>
              <div className="dropdown-content">
                <Link to="/admin/account">
                  <i className="fas fa-user"></i> Tài khoản
                </Link>
                <a href="#">
                  <i className="fas fa-cog"></i> Cài đặt
                </a>
                <Link to="/logout">
                  <i className="fas fa-sign-out-alt"></i> Đăng xuất
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}

export default AdminHeader;
