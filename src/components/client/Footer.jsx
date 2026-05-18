import React from "react";
import { useNavigate } from "react-router-dom";
import "./Footer.css";

export default function Footer() {
  const navigate = useNavigate();
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <div className="footer-logo">🍜 Hương Vị Việt</div>
            <p className="footer-desc">
              Nhà hàng ẩm thực Việt Nam cao cấp, mang đến những trải nghiệm
              hương vị đích thực và không gian ấm cúng cho mọi bữa ăn.
            </p>
            <div className="footer-socials">
              <a href="#" className="social-btn">f</a>
              <a href="#" className="social-btn">in</a>
              <a href="#" className="social-btn">@</a>
            </div>
          </div>
          <div>
            <div className="footer-col-title">Khám Phá</div>
            <button className="footer-link" onClick={() => navigate("/")}>Trang chủ</button>
            <button className="footer-link" onClick={() => navigate("/menu")}>Thực đơn</button>
            <button className="footer-link" onClick={() => navigate("/reservation")}>Đặt bàn</button>
            <button className="footer-link" onClick={() => navigate("/support")}>Liên hệ</button>
          </div>
          <div>
            <div className="footer-col-title">Liên Hệ</div>
            <p className="footer-info">📍 123 Nguyễn Huệ, Q.1, TP.HCM</p>
            <p className="footer-info">📞 (028) 1234 5678</p>
            <p className="footer-info">✉️ hello@huongviviet.vn</p>
            <p className="footer-info">🕐 Th.2 – CN: 10:00 – 22:00</p>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© 2026 <span>Hương Vị Việt</span>. All rights reserved.</span>
          <span>Made with ❤️ in Vietnam</span>
        </div>
      </div>
    </footer>
  );
}
