import React from "react";
import "./Login.css";

export default function Login({ setActiveTab }) {
  return (
    <div className="animate-fade-in form-card log-wrapper">
      <div className="log-left">
        <div className="log-icon-box">
          <svg
            className="icon-lg log-icon-svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2" />
            <path d="M7 2v20" />
            <path d="M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7" />
          </svg>
        </div>
        <h2 className="log-title">
          Thưởng Thức <br />
          <span className="log-title-hl">Đẳng Cấp</span>
        </h2>
        <p className="log-desc">
          Đăng nhập để nhận các đặc quyền riêng, dễ dàng quản lý đặt bàn và tận
          hưởng ẩm thực thượng hạng.
        </p>
      </div>

      <div className="log-right">
        <div className="log-inner">
          <h2 className="log-form-title">Chào mừng trở lại</h2>
          <p className="log-form-desc">
            Vui lòng đăng nhập để tiếp tục thao tác.
          </p>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              setActiveTab("home");
            }}
          >
            <div className="input-group">
              <label className="input-label">Email</label>
              <div style={{ position: "relative" }}>
                <svg
                  className="icon-sm log-input-icon"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect width="20" height="16" x="2" y="4" rx="2" />
                  <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                </svg>
                <input
                  type="email"
                  className="input-field log-input-field"
                  placeholder="you@example.com"
                />
              </div>
            </div>

            <div className="input-group">
              <label className="input-label">Mật khẩu</label>
              <div style={{ position: "relative" }}>
                <svg
                  className="icon-sm log-input-icon"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
                <input
                  type="password"
                  className="input-field log-input-field"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <button type="submit" className="btn btn-red log-submit-btn">
              Đăng Nhập
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
