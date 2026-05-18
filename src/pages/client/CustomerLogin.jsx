import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCustomerAuth } from "../../contexts/CustomerAuthContext";
import "./CustomerLogin.css";

export default function CustomerLogin() {
  const navigate = useNavigate();
  const { loginCustomer, registerCustomer } = useCustomerAuth();

  const [mode,   setMode]   = useState("login"); // "login" | "register"
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState("");
  const [success, setSuccess] = useState("");

  // Form fields
  const [form, setForm] = useState({
    username: "", password: "", confirmPassword: "",
    fullName: "", phone: "", email: "",
  });
  const [showPass, setShowPass] = useState(false);

  const set = (key) => (e) => setForm(f => ({ ...f, [key]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(""); setSuccess("");

    if (mode === "register" && form.password !== form.confirmPassword) {
      setError("Mật khẩu xác nhận không khớp."); return;
    }
    if (mode === "register" && form.password.length < 6) {
      setError("Mật khẩu phải có ít nhất 6 ký tự."); return;
    }

    setLoading(true);
    try {
      if (mode === "login") {
        await loginCustomer(form.username, form.password);
        navigate("/");
      } else {
        const data = await registerCustomer({
          username: form.username,
          password: form.password,
          fullName: form.fullName,
          phone:    form.phone,
          email:    form.email,
        });
        setSuccess(data.message || "Đăng ký thành công!");
        setTimeout(() => navigate("/"), 1500);
      }
    } catch (err) {
      setError(err.message || "Có lỗi xảy ra. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  };

  const switchMode = (m) => {
    setMode(m);
    setError(""); setSuccess("");
    setForm({ username:"", password:"", confirmPassword:"", fullName:"", phone:"", email:"" });
  };

  return (
    <div className="cl-page">
      {/* BG DECORATION */}
      <div className="cl-bg">
        <div className="cl-bg-orb cl-orb1" />
        <div className="cl-bg-orb cl-orb2" />
        <div className="cl-bg-img" />
      </div>

      {/* CARD */}
      <div className="cl-card">
        {/* LOGO */}
        <div className="cl-logo" onClick={() => navigate("/")}>
          <span className="cl-logo-icon">🍜</span>
          <span>Hương Vị<strong> Việt</strong></span>
        </div>

        {/* TABS */}
        <div className="cl-tabs">
          <button className={`cl-tab ${mode === "login" ? "active" : ""}`} onClick={() => switchMode("login")}>
            Đăng nhập
          </button>
          <button className={`cl-tab ${mode === "register" ? "active" : ""}`} onClick={() => switchMode("register")}>
            Đăng ký
          </button>
        </div>

        {/* HEADING */}
        <div className="cl-heading">
          <h2 className="cl-title">
            {mode === "login" ? "Chào mừng trở lại" : "Tạo tài khoản mới"}
          </h2>
          <p className="cl-subtitle">
            {mode === "login"
              ? "Đăng nhập để đặt bàn và theo dõi ưu đãi dành riêng cho bạn"
              : "Đăng ký để tận hưởng đặc quyền thành viên và nhiều ưu đãi hấp dẫn"}
          </p>
        </div>

        {/* FORM */}
        <form className="cl-form" onSubmit={handleSubmit}>
          {/* Register-only fields */}
          {mode === "register" && (
            <div className="cl-field">
              <label className="cl-label">Họ và tên *</label>
              <div className="cl-input-wrap">
                <span className="cl-icon">👤</span>
                <input className="cl-input" placeholder="Nguyễn Văn A"
                  value={form.fullName} onChange={set("fullName")} required />
              </div>
            </div>
          )}

          <div className="cl-field">
            <label className="cl-label">Tên đăng nhập *</label>
            <div className="cl-input-wrap">
              <span className="cl-icon">@</span>
              <input className="cl-input" placeholder="username"
                value={form.username} onChange={set("username")} required autoComplete="username" />
            </div>
          </div>

          {mode === "register" && (
            <div className="cl-grid-2">
              <div className="cl-field">
                <label className="cl-label">Số điện thoại</label>
                <div className="cl-input-wrap">
                  <span className="cl-icon">📞</span>
                  <input className="cl-input" placeholder="0901234567" type="tel"
                    value={form.phone} onChange={set("phone")} />
                </div>
              </div>
              <div className="cl-field">
                <label className="cl-label">Email</label>
                <div className="cl-input-wrap">
                  <span className="cl-icon">✉️</span>
                  <input className="cl-input" placeholder="email@example.com" type="email"
                    value={form.email} onChange={set("email")} />
                </div>
              </div>
            </div>
          )}

          <div className="cl-field">
            <label className="cl-label">Mật khẩu *</label>
            <div className="cl-input-wrap">
              <span className="cl-icon">🔒</span>
              <input className="cl-input"
                type={showPass ? "text" : "password"}
                placeholder={mode === "login" ? "Nhập mật khẩu" : "Tối thiểu 6 ký tự"}
                value={form.password} onChange={set("password")} required autoComplete={mode === "login" ? "current-password" : "new-password"} />
              <button type="button" className="cl-show-pass" onClick={() => setShowPass(s => !s)}>
                {showPass ? "🙈" : "👁️"}
              </button>
            </div>
          </div>

          {mode === "register" && (
            <div className="cl-field">
              <label className="cl-label">Xác nhận mật khẩu *</label>
              <div className="cl-input-wrap">
                <span className="cl-icon">🔐</span>
                <input className="cl-input"
                  type={showPass ? "text" : "password"}
                  placeholder="Nhập lại mật khẩu"
                  value={form.confirmPassword} onChange={set("confirmPassword")} required />
              </div>
            </div>
          )}

          {/* Messages */}
          {error   && <div className="cl-error">⚠️ {error}</div>}
          {success && <div className="cl-success">✓ {success}</div>}

          <button type="submit" className="cl-submit" disabled={loading}>
            {loading
              ? <span className="cl-spinner" />
              : mode === "login" ? "Đăng Nhập →" : "Tạo Tài Khoản →"}
          </button>
        </form>

        {/* BENEFITS (chỉ hiện ở tab đăng ký) */}
        {mode === "register" && (
          <div className="cl-benefits">
            {["🎁 Nhận ngay 100 điểm thưởng khi đăng ký",
              "🎂 Ưu đãi sinh nhật độc quyền",
              "📅 Đặt bàn ưu tiên, không chờ đợi",
              "💳 Tích điểm đổi quà mỗi lần ăn"].map((b, i) => (
              <div key={i} className="cl-benefit-item">{b}</div>
            ))}
          </div>
        )}

        {/* FOOTER */}
        <div className="cl-footer">
          <button className="cl-back-home" onClick={() => navigate("/")}>
            ← Về trang chủ
          </button>
          {mode === "login" && (
            <span className="cl-footer-hint">
              Chưa có tài khoản?{" "}
              <button className="cl-footer-link" onClick={() => switchMode("register")}>
                Đăng ký ngay
              </button>
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
