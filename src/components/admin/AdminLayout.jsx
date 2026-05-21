import React from "react";
import {
  Outlet,
  useNavigate,
  useLocation,
  useOutletContext,
} from "react-router-dom";
import {
  LayoutDashboard,
  Utensils,
  Coffee,
  Map,
  Users,
  UsersRound,
  Receipt,
  LogOut,
  Truck,
  TrendingUp,
  User,
  Settings,
} from "lucide-react";
import "./Admin.css";

export default function AdminLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const context = useOutletContext();

  const menuItems = [
    {
      path: "/system/admin/dashboard",
      icon: LayoutDashboard,
      label: "Tổng quan",
    },
    { path: "/system/admin/menu", icon: Utensils, label: "Quản lý Món ăn" },
    {
      path: "/system/admin/categories",
      icon: Coffee,
      label: "Danh mục Đồ uống",
    },
    { path: "/system/admin/tables", icon: Map, label: "Sơ đồ Vật lý" },
    {
      path: "/system/admin/employees",
      icon: Users,
      label: "Tài khoản Nhân viên",
    },
    {
      path: "/system/admin/customers",
      icon: UsersRound,
      label: "Quản lý Khách hàng",
    },
    {
      path: "/system/admin/payments",
      icon: Receipt,
      label: "Quản lý Thanh toán",
    },
    {
      path: "/system/admin/purchases",
      icon: Truck,
      label: "Nhập hàng & Nhà cung cấp",
    },
    {
      path: "/system/admin/profit",
      icon: TrendingUp,
      label: "Quản lý Lợi nhuận",
    },
  ];

  const profileItems = [
    {
      path: "/system/admin/profile",
      icon: User,
      label: "Hồ sƠ cá nhân",
    },
    {
      path: "/system/admin/settings",
      icon: Settings,
      label: "Cài đặt hệ thống",
    },
  ];

  return (
    <div className="admin-layout">
      {/* SIDEBAR BÊN TRÁI */}
      <aside className="admin-sidebar">
        <div className="sidebar-header">
          <h2>ADMIN</h2>
        </div>

        <nav className="sidebar-nav custom-scrollbar">
          {menuItems.map((item) => (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={`sidebar-link ${location.pathname === item.path ? "active" : ""}`}
            >
              <item.icon size={14} />
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-profile-section">
          {profileItems.map((item) => (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={`sidebar-link ${location.pathname === item.path ? "active" : ""}`}
            >
              <item.icon size={14} />
              <span>{item.label}</span>
            </button>
          ))}
        </div>

        <div className="sidebar-footer">
          <button
            onClick={() => navigate("/")}
            className="sidebar-link text-danger"
          >
            <LogOut size={14} />
            <span>Về Trang chủ</span>
          </button>
        </div>
      </aside>

      {/* KHU VỰC NỘI DUNG CHÍNH (CÓ THỂ CUỘN) */}
      <main className="admin-main-content custom-scrollbar">
        <Outlet context={context} />
      </main>
    </div>
  );
}
