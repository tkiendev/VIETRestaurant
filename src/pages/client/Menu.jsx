import React, { useState, useEffect } from "react";
import { API_URL } from "../../config/api";
import "./Menu.css";

const MENU_API_URL = `${API_URL}/menu-items`;

export default function Menu() {
  const [items, setItems] = useState([]);
  const [cats, setCats] = useState([]);
  const [active, setActive] = useState("Tất cả");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(MENU_API_URL)
      .then((r) => r.json())
      .then((data) => {
        const list = data.map((m) => ({
          id: m.menuItemId,
          name: m.itemName,
          cat: m.categoryName || "Khác",
          price: m.price,
          img:
            m.imageUrl ||
            `https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=400&q=80`,
        }));
        setItems(list);
        const unique = ["Tất cả", ...new Set(list.map((i) => i.cat))];
        setCats(unique);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const fmt = (n) => Number(n).toLocaleString("vi-VN") + " ₫";

  const filtered = items.filter(
    (i) =>
      (active === "Tất cả" || i.cat === active) &&
      (!search || i.name.toLowerCase().includes(search.toLowerCase())),
  );

  return (
    <div className="menu-page animate-fade-up">
      {/* PAGE HERO */}
      <div className="menu-hero">
        <div className="menu-hero-bg" />
        <div className="container menu-hero-content">
          <div className="section-label">Thực Đơn</div>
          <h1 className="section-title">
            Khám Phá <span>Hương Vị</span>
          </h1>
          <p
            style={{ color: "var(--text-muted)", marginTop: 12, fontSize: 15 }}
          >
            Hơn 200 món ăn được chế biến từ nguyên liệu tươi sạch mỗi ngày
          </p>
        </div>
      </div>

      <div className="container">
        {/* SEARCH + FILTER */}
        <div className="menu-toolbar">
          <div className="menu-search-wrap">
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ color: "var(--text-muted)" }}
            >
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.35-4.35" />
            </svg>
            <input
              className="menu-search"
              placeholder="Tìm món ăn..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="menu-cats">
            {cats.map((c) => (
              <button
                key={c}
                onClick={() => setActive(c)}
                className={`menu-cat-btn ${active === c ? "active" : ""}`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        {/* GRID */}
        {loading ? (
          <div className="menu-loading">
            <div className="menu-spinner" />
            <span>Đang tải thực đơn...</span>
          </div>
        ) : filtered.length === 0 ? (
          <div className="menu-empty">
            <span style={{ fontSize: 48 }}>🍽️</span>
            <p>Không tìm thấy món ăn nào</p>
          </div>
        ) : (
          <div className="menu-grid">
            {filtered.map((item) => (
              <div key={item.id} className="dish-card">
                <div className="dish-card-img-wrap">
                  <img
                    src={item.img}
                    alt={item.name}
                    className="dish-card-img"
                    onError={(e) => {
                      e.target.src =
                        "https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=400&q=80";
                    }}
                  />
                </div>
                <div className="dish-card-body">
                  <div className="dish-card-category">{item.cat}</div>
                  <h3 className="dish-card-name">{item.name}</h3>
                  <div
                    className="dish-card-footer"
                    style={{ marginTop: "auto" }}
                  >
                    <span className="dish-card-price">{fmt(item.price)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
