import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useCustomerAuth } from "../../contexts/CustomerAuthContext";
import "./Header.css";

export default function Header() {
  const navigate = useNavigate();
  const location = useLocation();
  const { customer, logoutCustomer } = useCustomerAuth();
  const [scrolled, setScrolled] = useState(false);
  const [dropdown, setDropdown] = useState(false);
  const dropRef = useRef(null);

  const path = location.pathname;
  const active = path.includes("/menu")
    ? "menu"
    : path.includes("/reservation")
      ? "reservation"
      : path.includes("/support")
        ? "support"
        : "home";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Đóng dropdown khi click bên ngoài
  useEffect(() => {
    const handler = (e) => {
      if (dropRef.current && !dropRef.current.contains(e.target)) {
        setDropdown(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const links = [
    { key: "home", label: "Trang chủ", path: "/" },
    { key: "menu", label: "Thực đơn", path: "/menu" },
    { key: "support", label: "Liên hệ", path: "/support" },
  ];

  return (
    <header className={`header ${scrolled ? "scrolled" : ""}`}>
      <div className="container header-container">
        {/* LOGO */}
        <div className="logo" onClick={() => navigate("/")}>
          {/* <div className="logo-icon">
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2" />
              <path d="M7 2v20" />
              <path d="M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7" />
            </svg>
          </div> */}
          <span>
            VIET<span className="logo-text-light">Restaurant</span>
          </span>
        </div>

        {/* NAV */}
        <nav className="nav-menu">
          {links.map((l) => (
            <button
              key={l.key}
              onClick={() => navigate(l.path)}
              className={`nav-link ${active === l.key ? "active" : ""}`}
            >
              {l.label}
            </button>
          ))}
        </nav>

        {/* ACTIONS */}
        <div className="header-actions">
          {customer ? (
            /* ĐÃ ĐĂNG NHẬP — avatar + dropdown */
            <div className="hdr-avatar-wrap" ref={dropRef}>
              <button
                className="hdr-avatar"
                onClick={() => setDropdown((d) => !d)}
              >
                <span className="hdr-avatar-icon">
                  {customer.fullName?.[0]?.toUpperCase() || "K"}
                </span>
                <div className="hdr-avatar-info">
                  <span className="hdr-name">
                    {customer.fullName || "Khách hàng"}
                  </span>
                  <span className="hdr-tier">
                    {customer.customerTier || "Thành viên"}
                  </span>
                </div>
                <span className="hdr-chevron">{dropdown ? "▲" : "▼"}</span>
              </button>
              {dropdown && (
                <div className="hdr-dropdown">
                  <div className="hdr-dropdown-user">
                    <div className="hdr-dropdown-name">{customer.fullName}</div>
                    <div className="hdr-dropdown-pts">
                      🏆 {customer.rewardPoints || 0} điểm thưởng
                    </div>
                  </div>
                  <div className="hdr-dropdown-divider" />
                  <button
                    className="hdr-dropdown-item"
                    onClick={() => {
                      navigate("/reservation");
                      setDropdown(false);
                    }}
                  >
                    📅 Đặt bàn
                  </button>
                  <button
                    className="hdr-dropdown-item danger"
                    onClick={() => {
                      logoutCustomer();
                      setDropdown(false);
                    }}
                  >
                    🚪 Đăng xuất
                  </button>
                </div>
              )}
            </div>
          ) : (
            /* CHƯA ĐĂNG NHẬP */
            <>
              <button
                className="btn-login"
                onClick={() => navigate("/customer-login")}
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
                Đăng nhập
              </button>
              <button
                className="btn-book"
                onClick={() => navigate("/reservation")}
              >
                Đặt bàn
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
