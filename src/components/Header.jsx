import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  UtensilsCrossed,
  MonitorSmartphone,
  ChefHat,
  Receipt,
  LayoutDashboard,
  Bell,
  User,
  Settings,
  LogOut,
  CreditCard,
  AlertTriangle,
} from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import "./Header.css";

export default function Header({ kitchenAlertCount }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, role, logout, can } = useAuth();

  // State quản lý việc mở/đóng các menu thả xuống
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const navItems = [
    {
      id: "order",
      path: "/system/order",
      icon: MonitorSmartphone,
      label: "Phục vụ",
      allowedPermissions: ["order.view"],
    },
    {
      id: "kitchen",
      path: "/system/kitchen",
      icon: ChefHat,
      label: "Bếp KDS",
      alert: kitchenAlertCount,
      allowedPermissions: ["kitchen.view"],
    },
    {
      id: "cashier",
      path: "/system/cashier",
      icon: Receipt,
      label: "Thu ngân",
      allowedPermissions: ["cashier.view"],
    },
    {
      id: "admin",
      indexPath: "/system/admin",
      path: "/system/admin/dashboard",
      icon: LayoutDashboard,
      label: "Quản trị",
      allowedPermissions: ["admin.menu.view"],
    },
  ];

  // Dữ liệu mẫu cho Thông báo
  const mockNotifications = [
    {
      id: 1,
      type: "payment",
      title: "Bàn 5 yêu cầu thanh toán",
      time: "2 phút trước",
      unread: true,
      icon: CreditCard,
      color: "text-blue-500",
      bg: "bg-blue-50",
    },
    {
      id: 2,
      type: "kitchen",
      title: "Bếp: Đã nấu xong order Bàn 2",
      time: "15 phút trước",
      unread: true,
      icon: ChefHat,
      color: "text-emerald-500",
      bg: "bg-emerald-50",
    },
    {
      id: 3,
      type: "alert",
      title: "Hệ thống: Nguyên liệu Gà sắp hết",
      time: "1 giờ trước",
      unread: false,
      icon: AlertTriangle,
      color: "text-amber-500",
      bg: "bg-amber-50",
    },
  ];

  // Hàm tiện ích đóng tất cả menu
  const closeAllMenus = () => {
    setIsNotifOpen(false);
    setIsProfileOpen(false);
  };

  return (
    <header className="main-header">
      {/* Lớp phủ ẩn giúp click ra ngoài để đóng menu */}
      {(isNotifOpen || isProfileOpen) && (
        <div className="header-overlay" onClick={closeAllMenus}></div>
      )}

      <div className="header-container">
        {/* LOGO */}
        <div className="header-logo" onClick={() => navigate("/")}>
          {/* <div className="logo-icon">
            <UtensilsCrossed size={18} />
          </div> */}
          <h1 className="logo-text">VIETRestaurant</h1>
        </div>

        {/* NAVIGATION BAR */}
        <nav className="nav-bar">
          {navItems
            .filter((nav) =>
              nav.allowedPermissions
                ? nav.allowedPermissions.some((permission) => can(permission))
                : true,
            )
            .map((nav) => {
              const isActive = nav.indexPath
                ? location.pathname.includes(nav.indexPath)
                : location.pathname.includes(nav.path);

              return (
                <button
                  key={nav.id}
                  onClick={() => navigate(nav.path)}
                  className={`nav-item ${isActive ? "active" : ""}`}
                >
                  <nav.icon size={13} className="nav-icon" />
                  <span className="nav-label">{nav.label}</span>
                  {nav.alert > 0 && (
                    <span className="nav-alert">{nav.alert}</span>
                  )}
                </button>
              );
            })}
        </nav>

        {/* ACTIONS & PROFILE */}
        <div className="header-actions">
          {/* Nút Chuông Thông báo */}
          <div className="dropdown-wrapper">
            <button
              className={`bell-icon-btn ${isNotifOpen ? "active" : ""}`}
              onClick={() => {
                setIsNotifOpen(!isNotifOpen);
                setIsProfileOpen(false);
              }}
            >
              <Bell size={16} />
              <span className="bell-dot"></span>
            </button>

            {/* Dropdown Thông báo */}
            {isNotifOpen && (
              <div className="dropdown-menu notif-menu">
                <div className="dropdown-header">
                  <h3>Thông báo mới</h3>
                  <button className="mark-read-btn">Đánh dấu đã đọc</button>
                </div>
                <div className="dropdown-body custom-scrollbar">
                  {mockNotifications.map((notif) => (
                    <div
                      key={notif.id}
                      className={`notif-item ${notif.unread ? "unread" : ""}`}
                    >
                      <div className={`notif-icon ${notif.bg} ${notif.color}`}>
                        <notif.icon size={12} />
                      </div>
                      <div className="notif-content">
                        <p className="notif-title">{notif.title}</p>
                        <span className="notif-time">{notif.time}</span>
                      </div>
                      {notif.unread && <span className="unread-dot"></span>}
                    </div>
                  ))}
                </div>
                <div className="dropdown-footer">
                  <button>Xem tất cả thông báo</button>
                </div>
              </div>
            )}
          </div>

          {/* Avatar Cá nhân */}
          <div className="dropdown-wrapper">
            <div
              className={`profile-avatar ${isProfileOpen ? "active" : ""}`}
              onClick={() => {
                setIsProfileOpen(!isProfileOpen);
                setIsNotifOpen(false);
              }}
            ></div>

            {/* Dropdown Thông tin cá nhân */}
            {isProfileOpen && (
              <div className="dropdown-menu profile-menu">
                <div className="profile-header">
                  <div className="profile-avatar-large"></div>
                  <div className="profile-info">
                    <h4 className="profile-name">
                      {user ? user.fullName : "Người dùng"}
                    </h4>
                    <p className="profile-role">
                      {role === "admin" ? "Quản trị viên" : role}
                    </p>
                  </div>
                </div>
                <div className="profile-actions">
                  <button className="profile-action-btn" onClick={() => { navigate("/system/admin/profile"); closeAllMenus(); }}>
                    <User size={14} /> Hồ sơ cá nhân
                  </button>
                  <button className="profile-action-btn" onClick={() => { navigate("/system/admin/settings"); closeAllMenus(); }}>
                    <Settings size={14} /> Cài đặt hệ thống
                  </button>
                  <div className="divider"></div>
                  <button
                    className="profile-action-btn logout"
                    onClick={logout}
                  >
                    <LogOut size={14} /> Đăng xuất
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
