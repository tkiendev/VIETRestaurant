import React, { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import "./Home.css";

const DISHES = [
  { id:1, name:"Phở Bò Kobe", cat:"Món Nước", price:"250.000 ₫",
    desc:"Thịt bò Kobe thượng hạng, hầm xương 24h, nước dùng thanh ngọt thơm lừng.",
    img:"https://images.unsplash.com/photo-1582878826629-29b7ad1cb438?auto=format&fit=crop&w=600&q=80",
    badge:"Top 1" },
  { id:2, name:"Cơm Tấm Sườn Bì", cat:"Cơm", price:"85.000 ₫",
    desc:"Cơm tấm dẻo thơm, sườn nướng than hoa đậm đà, bì chả chuẩn vị Sài Gòn.",
    img:"https://images.unsplash.com/photo-1626200921473-10e08f1b626e?auto=format&fit=crop&w=600&q=80",
    badge:"Top 2" },
  { id:3, name:"Bò Lúc Lắc Khoai Tây", cat:"Món Xào", price:"180.000 ₫",
    desc:"Bò mềm mọng nước xào lúc lắc với bơ tỏi, ăn kèm khoai tây chiên giòn.",
    img:"https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=600&q=80",
    badge:"Top 3" },
];

const STATS = [
  { num:"12+",  label:"Năm Kinh Nghiệm" },
  { num:"200+", label:"Món Ăn Đặc Sắc" },
  { num:"98%",  label:"Khách Hài Lòng" },
  { num:"50+",  label:"Nhân Viên Chuyên Nghiệp" },
];

const VALUES = [
  { icon:"🥩", title:"Nguyên Liệu Tươi Sạch",
    desc:"100% nguyên liệu tươi mới mỗi ngày, nhập từ các nhà cung cấp uy tín trong nước." },
  { icon:"⭐", title:"Hương Vị Độc Quyền",
    desc:"Công thức độc quyền từ bếp trưởng 20 năm kinh nghiệm, tạo nên dấu ấn không thể nhầm." },
  { icon:"🛡️", title:"Vệ Sinh An Toàn",
    desc:"Quy trình chế biến khép kín, đạt chuẩn HACCP và kiểm định vệ sinh thực phẩm." },
  { icon:"🚀", title:"Phục Vụ Tận Tâm",
    desc:"Đội ngũ phục vụ chuyên nghiệp, thân thiện — mang đến trải nghiệm 5 sao tại bàn." },
];

export default function Home() {
  const navigate = useNavigate();
  const heroRef  = useRef(null);

  useEffect(() => {
    const el = heroRef.current;
    if (!el) return;
    const onScroll = () => {
      el.style.setProperty("--parallax", `${window.scrollY * 0.4}px`);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="home animate-fade-up">
      {/* ====== HERO ====== */}
      <section className="hero" ref={heroRef}>
        <div className="hero-bg" />
        <div className="hero-overlay" />
        <div className="container hero-content">
          <div className="hero-left">
            <span className="hero-eyebrow">🍜 Ẩm Thực Việt Đích Thực</span>
            <h1 className="hero-title">
              Hương Vị <br />
              <span className="hero-title-gold">Không Thể <br />Quên</span>
            </h1>
            <p className="hero-desc">
              Trải nghiệm không gian ẩm thực cao cấp cùng những món ăn Việt
              được chế biến từ nguyên liệu tươi sạch và bí quyết gia truyền độc đáo.
            </p>
            <div className="hero-actions">
              <button className="btn-gold" onClick={() => navigate("/reservation")}>
                Đặt Bàn Ngay
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
                  stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="m9 18 6-6-6-6"/>
                </svg>
              </button>
              <button className="btn-ghost" onClick={() => navigate("/menu")}>
                Xem Thực Đơn
              </button>
            </div>
          </div>
          <div className="hero-right">
            <div className="hero-img-wrap">
              <img
                src="https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=700&q=85"
                alt="Món ăn đặc sắc"
                className="hero-img"
              />
              <div className="hero-badge-float">
                <span className="hero-badge-num">12</span>
                <span className="hero-badge-text">Năm<br/>Kinh nghiệm</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ====== STATS ====== */}
      <section className="stats-section">
        <div className="container">
          <div className="stats-grid">
            {STATS.map((s, i) => (
              <div key={i} className="stat-item">
                <div className="stat-num">{s.num}</div>
                <div className="stat-label">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ====== CATEGORIES ====== */}
      <section className="cats-section">
        <div className="container">
          <div className="section-header">
            <div className="section-label">Danh Mục</div>
            <h2 className="section-title">Khám Phá <span>Thực Đơn</span></h2>
          </div>
          <div className="cats-grid">
            {[
              { label:"Món Nước", emoji:"🍜", img:"https://images.unsplash.com/photo-1582878826629-29b7ad1cb438?auto=format&fit=crop&w=300&q=80" },
              { label:"Cơm Đĩa", emoji:"🍚", img:"https://images.unsplash.com/photo-1626200921473-10e08f1b626e?auto=format&fit=crop&w=300&q=80" },
              { label:"Món Xào", emoji:"🥩", img:"https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=300&q=80" },
              { label:"Khai Vị", emoji:"🥗", img:"https://images.unsplash.com/photo-1550461716-bf0ceeb4225a?auto=format&fit=crop&w=300&q=80" },
              { label:"Đồ Uống", emoji:"🍵", img:"https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=300&q=80" },
            ].map((c, i) => (
              <div key={i} className="cat-card" onClick={() => navigate("/menu")}>
                <div className="cat-img-wrap">
                  <img src={c.img} alt={c.label} className="cat-img" />
                  <div className="cat-overlay" />
                </div>
                <div className="cat-info">
                  <span className="cat-emoji">{c.emoji}</span>
                  <span className="cat-label">{c.label}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ====== BEST SELLERS ====== */}
      <section className="dishes-section">
        <div className="container">
          <div className="section-header">
            <div className="section-label">Nổi Bật</div>
            <h2 className="section-title">Món Ngon <span>Bán Chạy</span></h2>
            <p className="section-desc">Những món ăn được yêu thích nhất — do chính thực khách bình chọn</p>
          </div>
          <div className="grid-3">
            {DISHES.map(d => (
              <div key={d.id} className="dish-card" onClick={() => navigate("/menu")}>
                <div className="dish-card-img-wrap">
                  <img src={d.img} alt={d.name} className="dish-card-img" />
                  <span className="dish-card-badge">{d.badge}</span>
                </div>
                <div className="dish-card-body">
                  <div className="dish-card-category">{d.cat}</div>
                  <h3 className="dish-card-name">{d.name}</h3>
                  <p className="dish-card-desc">{d.desc}</p>
                  <div className="dish-card-footer">
                    <span className="dish-card-price">{d.price}</span>
                    <span className="dish-card-arrow">→</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ====== PROMO BANNER ====== */}
      <section className="promo-section">
        <div className="container">
          <div className="promo-grid">
            <div className="promo-card promo-gold" onClick={() => navigate("/menu")}>
              <div className="promo-text">
                <span className="promo-tag">Siêu Tiết Kiệm</span>
                <h3 className="promo-title">Combo<br/>Sinh Viên</h3>
                <p className="promo-desc">Thưởng thức no nê chỉ từ <strong>45.000đ</strong>. Tặng kèm 1 ly Trà Tắc khổng lồ!</p>
                <button className="promo-btn">Khám phá →</button>
              </div>
              <img className="promo-img"
                src="https://images.unsplash.com/photo-1626200921473-10e08f1b626e?auto=format&fit=crop&w=400&q=80"
                alt="Combo sinh viên" />
            </div>
            <div className="promo-card promo-dark" onClick={() => navigate("/reservation")}>
              <div className="promo-text">
                <span className="promo-tag">Ưu Đãi Đặc Biệt</span>
                <h3 className="promo-title">Giảm 20%<br/>Đặt Bàn Trước</h3>
                <p className="promo-desc">Chỉ áp dụng khi đặt bàn qua Website và chọn món trước.</p>
                <button className="promo-btn promo-btn-gold">Đặt bàn ngay →</button>
              </div>
              <img className="promo-img"
                src="https://images.unsplash.com/photo-1582878826629-29b7ad1cb438?auto=format&fit=crop&w=400&q=80"
                alt="Ưu đãi đặt bàn" />
            </div>
          </div>
        </div>
      </section>

      {/* ====== VALUES ====== */}
      <section className="values-section">
        <div className="container">
          <div className="section-header">
            <div className="section-label">Cam Kết</div>
            <h2 className="section-title">Tại Sao Chọn <span>Chúng Tôi?</span></h2>
          </div>
          <div className="values-grid">
            {VALUES.map((v, i) => (
              <div key={i} className="value-card">
                <div className="value-icon">{v.icon}</div>
                <h3 className="value-title">{v.title}</h3>
                <p className="value-desc">{v.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ====== CTA ====== */}
      <section className="cta-section">
        <div className="container">
          <div className="cta-inner">
            <div className="cta-glow" />
            <div className="cta-content">
              <div className="section-label">Sẵn Sàng?</div>
              <h2 className="cta-title">Đặt Bàn Ngay <span>Hôm Nay</span></h2>
              <p className="cta-desc">
                Giữ chỗ trước để có trải nghiệm ẩm thực trọn vẹn nhất
                cùng gia đình và người thân.
              </p>
              <div className="cta-actions">
                <button className="btn-gold" onClick={() => navigate("/reservation")}>
                  Đặt Bàn Ngay
                </button>
                <button className="btn-ghost" onClick={() => navigate("/support")}>
                  Liên Hệ Chúng Tôi
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
