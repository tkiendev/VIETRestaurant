import React, { useState } from "react";
import {
  Settings,
  Bell,
  Monitor,
  Globe,
  Palette,
  Volume2,
  Wifi,
  Clock,
  Database,
  Shield,
  Save,
  RotateCcw,
  CheckCircle,
  ChevronRight,
  Sun,
  Moon,
  Smartphone,
} from "lucide-react";
import "./SettingsPage.css";

const SECTIONS = ["Hiển thị", "Thông báo", "Hệ thống", "Bảo mật"];

export default function SettingsPage() {
  const [activeSection, setActiveSection] = useState("Hiển thị");
  const [saved, setSaved] = useState(false);

  const [settings, setSettings] = useState({
    // Hiển thị
    theme: "light",
    language: "vi",
    fontSize: "medium",
    compactMode: false,
    showAnimations: true,

    // Thông báo
    soundEnabled: true,
    desktopNotif: true,
    kitchenAlert: true,
    paymentAlert: true,
    lowStockAlert: true,
    alertVolume: 70,

    // Hệ thống
    autoRefreshInterval: "30",
    sessionTimeout: "60",
    currency: "VND",
    timezone: "Asia/Ho_Chi_Minh",
    dateFormat: "DD/MM/YYYY",

    // Bảo mật
    twoFactor: false,
    loginHistory: true,
    rememberDevice: true,
  });

  const update = (key, val) => setSettings((s) => ({ ...s, [key]: val }));

  const handleSave = () => {
    localStorage.setItem("app_settings", JSON.stringify(settings));
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const handleReset = () => {
    if (confirm("Đặt lại toàn bộ cài đặt về mặc định?")) {
      localStorage.removeItem("app_settings");
      window.location.reload();
    }
  };

  return (
    <div className="sp-wrapper sp-fade-in">
      <div className="sp-header">
        <div className="sp-header-title">
          <span className="sp-header-icon"><Settings size={16} /></span>
          <h2>Cài đặt hệ thống</h2>
        </div>
        <div className="sp-header-actions">
          <button className="sp-btn-reset" onClick={handleReset}>
            <RotateCcw size={13} /> Đặt lại mặc định
          </button>
          <button className="sp-btn-save" onClick={handleSave}>
            <Save size={13} />
            {saved ? "Đã lưu ✓" : "Lưu cài đặt"}
          </button>
        </div>
      </div>

      {saved && (
        <div className="sp-toast-success">
          <CheckCircle size={14} /> Cài đặt đã được lưu thành công!
        </div>
      )}

      <div className="sp-layout">
        {/* SIDEBAR */}
        <nav className="sp-sidebar">
          {SECTIONS.map((s) => (
            <button
              key={s}
              className={`sp-nav-item ${activeSection === s ? "active" : ""}`}
              onClick={() => setActiveSection(s)}
            >
              {s === "Hiển thị" && <Monitor size={14} />}
              {s === "Thông báo" && <Bell size={14} />}
              {s === "Hệ thống" && <Database size={14} />}
              {s === "Bảo mật" && <Shield size={14} />}
              <span>{s}</span>
              <ChevronRight size={12} className="sp-nav-arrow" />
            </button>
          ))}
        </nav>

        {/* CONTENT */}
        <div className="sp-content">
          {/* ===== HIỂN THỊ ===== */}
          {activeSection === "Hiển thị" && (
            <div className="sp-section sp-anim">
              <h3 className="sp-section-title"><Monitor size={15} /> Hiển thị & Giao diện</h3>

              <div className="sp-group">
                <label className="sp-group-label">Chủ đề giao diện</label>
                <div className="sp-theme-grid">
                  {[
                    { val: "light", label: "Sáng", icon: Sun },
                    { val: "dark", label: "Tối", icon: Moon },
                    { val: "system", label: "Hệ thống", icon: Smartphone },
                  ].map(({ val, label, icon: Icon }) => (
                    <button
                      key={val}
                      className={`sp-theme-btn ${settings.theme === val ? "active" : ""}`}
                      onClick={() => update("theme", val)}
                    >
                      <Icon size={18} />
                      <span>{label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="sp-group">
                <label className="sp-group-label">Cỡ chữ</label>
                <div className="sp-radio-group">
                  {["small", "medium", "large"].map((v) => (
                    <label key={v} className={`sp-radio-btn ${settings.fontSize === v ? "active" : ""}`}>
                      <input
                        type="radio"
                        name="fontSize"
                        checked={settings.fontSize === v}
                        onChange={() => update("fontSize", v)}
                      />
                      {v === "small" ? "Nhỏ" : v === "medium" ? "Vừa" : "Lớn"}
                    </label>
                  ))}
                </div>
              </div>

              <div className="sp-toggle-row">
                <div>
                  <p className="sp-toggle-label">Chế độ gọn</p>
                  <p className="sp-toggle-desc">Thu gọn padding và khoảng cách các phần tử</p>
                </div>
                <button
                  className={`sp-toggle ${settings.compactMode ? "on" : ""}`}
                  onClick={() => update("compactMode", !settings.compactMode)}
                />
              </div>

              <div className="sp-toggle-row">
                <div>
                  <p className="sp-toggle-label">Hiệu ứng chuyển động</p>
                  <p className="sp-toggle-desc">Bật / tắt animation trong toàn bộ ứng dụng</p>
                </div>
                <button
                  className={`sp-toggle ${settings.showAnimations ? "on" : ""}`}
                  onClick={() => update("showAnimations", !settings.showAnimations)}
                />
              </div>
            </div>
          )}

          {/* ===== THÔNG BÁO ===== */}
          {activeSection === "Thông báo" && (
            <div className="sp-section sp-anim">
              <h3 className="sp-section-title"><Bell size={15} /> Cài đặt thông báo</h3>

              <div className="sp-toggle-row">
                <div>
                  <p className="sp-toggle-label">Âm thanh thông báo</p>
                  <p className="sp-toggle-desc">Phát tiếng khi có thông báo mới</p>
                </div>
                <button
                  className={`sp-toggle ${settings.soundEnabled ? "on" : ""}`}
                  onClick={() => update("soundEnabled", !settings.soundEnabled)}
                />
              </div>

              {settings.soundEnabled && (
                <div className="sp-slider-row">
                  <div className="sp-slider-label">
                    <Volume2 size={13} />
                    <span>Âm lượng</span>
                    <span className="sp-slider-val">{settings.alertVolume}%</span>
                  </div>
                  <input
                    type="range"
                    min={0} max={100}
                    value={settings.alertVolume}
                    onChange={(e) => update("alertVolume", Number(e.target.value))}
                    className="sp-slider"
                  />
                </div>
              )}

              <div className="sp-toggle-row">
                <div>
                  <p className="sp-toggle-label">Thông báo trình duyệt</p>
                  <p className="sp-toggle-desc">Hiển thị popup thông báo trên màn hình</p>
                </div>
                <button
                  className={`sp-toggle ${settings.desktopNotif ? "on" : ""}`}
                  onClick={() => update("desktopNotif", !settings.desktopNotif)}
                />
              </div>

              <div className="sp-divider" />
              <p className="sp-sub-label">Loại thông báo</p>

              {[
                { key: "kitchenAlert", label: "Bếp xong món", desc: "Thông báo khi bếp hoàn thành một món" },
                { key: "paymentAlert", label: "Yêu cầu thanh toán", desc: "Khi khách yêu cầu tính tiền" },
                { key: "lowStockAlert", label: "Nguyên liệu sắp hết", desc: "Cảnh báo khi tồn kho thấp" },
              ].map(({ key, label, desc }) => (
                <div key={key} className="sp-toggle-row sp-toggle-sm">
                  <div>
                    <p className="sp-toggle-label">{label}</p>
                    <p className="sp-toggle-desc">{desc}</p>
                  </div>
                  <button
                    className={`sp-toggle ${settings[key] ? "on" : ""}`}
                    onClick={() => update(key, !settings[key])}
                  />
                </div>
              ))}
            </div>
          )}

          {/* ===== HỆ THỐNG ===== */}
          {activeSection === "Hệ thống" && (
            <div className="sp-section sp-anim">
              <h3 className="sp-section-title"><Database size={15} /> Cài đặt vận hành</h3>

              <div className="sp-select-row">
                <label><Globe size={13} /> Ngôn ngữ</label>
                <select value={settings.language} onChange={(e) => update("language", e.target.value)}>
                  <option value="vi">🇻🇳 Tiếng Việt</option>
                  <option value="en">🇺🇸 English</option>
                </select>
              </div>

              <div className="sp-select-row">
                <label><Clock size={13} /> Múi giờ</label>
                <select value={settings.timezone} onChange={(e) => update("timezone", e.target.value)}>
                  <option value="Asia/Ho_Chi_Minh">GMT+7 — Hồ Chí Minh</option>
                  <option value="Asia/Bangkok">GMT+7 — Bangkok</option>
                  <option value="Asia/Singapore">GMT+8 — Singapore</option>
                </select>
              </div>

              <div className="sp-select-row">
                <label><Clock size={13} /> Định dạng ngày</label>
                <select value={settings.dateFormat} onChange={(e) => update("dateFormat", e.target.value)}>
                  <option value="DD/MM/YYYY">DD/MM/YYYY (31/12/2025)</option>
                  <option value="MM/DD/YYYY">MM/DD/YYYY (12/31/2025)</option>
                  <option value="YYYY-MM-DD">YYYY-MM-DD (2025-12-31)</option>
                </select>
              </div>

              <div className="sp-select-row">
                <label><Wifi size={13} /> Tự động làm mới dữ liệu</label>
                <select value={settings.autoRefreshInterval} onChange={(e) => update("autoRefreshInterval", e.target.value)}>
                  <option value="15">Mỗi 15 giây</option>
                  <option value="30">Mỗi 30 giây</option>
                  <option value="60">Mỗi 60 giây</option>
                  <option value="0">Tắt tự động làm mới</option>
                </select>
              </div>

              <div className="sp-select-row">
                <label><Clock size={13} /> Hết phiên đăng nhập sau</label>
                <select value={settings.sessionTimeout} onChange={(e) => update("sessionTimeout", e.target.value)}>
                  <option value="30">30 phút</option>
                  <option value="60">60 phút</option>
                  <option value="120">2 giờ</option>
                  <option value="480">8 giờ</option>
                  <option value="0">Không hết hạn</option>
                </select>
              </div>
            </div>
          )}

          {/* ===== BẢO MẬT ===== */}
          {activeSection === "Bảo mật" && (
            <div className="sp-section sp-anim">
              <h3 className="sp-section-title"><Shield size={15} /> Cài đặt bảo mật</h3>

              <div className="sp-toggle-row">
                <div>
                  <p className="sp-toggle-label">Xác thực 2 lớp (2FA)</p>
                  <p className="sp-toggle-desc">Yêu cầu mã OTP khi đăng nhập từ thiết bị mới</p>
                </div>
                <button
                  className={`sp-toggle ${settings.twoFactor ? "on" : ""}`}
                  onClick={() => update("twoFactor", !settings.twoFactor)}
                />
              </div>

              <div className="sp-toggle-row">
                <div>
                  <p className="sp-toggle-label">Lưu lịch sử đăng nhập</p>
                  <p className="sp-toggle-desc">Ghi lại thời gian và địa điểm đăng nhập</p>
                </div>
                <button
                  className={`sp-toggle ${settings.loginHistory ? "on" : ""}`}
                  onClick={() => update("loginHistory", !settings.loginHistory)}
                />
              </div>

              <div className="sp-toggle-row">
                <div>
                  <p className="sp-toggle-label">Nhớ thiết bị đã đăng nhập</p>
                  <p className="sp-toggle-desc">Bỏ qua bước xác thực trên thiết bị đáng tin cậy</p>
                </div>
                <button
                  className={`sp-toggle ${settings.rememberDevice ? "on" : ""}`}
                  onClick={() => update("rememberDevice", !settings.rememberDevice)}
                />
              </div>

              <div className="sp-info-box">
                <Shield size={14} />
                <p>Các cài đặt bảo mật sẽ có hiệu lực ngay sau khi lưu. Một số thay đổi yêu cầu đăng nhập lại.</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
