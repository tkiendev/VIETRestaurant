import React, { useState, useEffect, useRef } from "react";
import {
  Settings,
  Bell,
  Monitor,
  Globe,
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
  Palette,
  Download,
  Upload,
  Info,
  AlertTriangle,
  RefreshCw,
  Eye,
  EyeOff,
  Play,
} from "lucide-react";
import {
  loadSettings,
  saveSettings,
  resetSettings,
  applySettings,
  playAlertSound,
  DEFAULT_SETTINGS,
} from "../../hooks/useSettings";
import "./SettingsPage.css";

const SECTIONS = ["Hiển thị", "Thông báo", "Hệ thống", "Bảo mật", "Về ứng dụng"];

const COLOR_PRESETS = [
  { label: "Indigo (Mặc định)", value: "#4f46e5" },
  { label: "Violet", value: "#7c3aed" },
  { label: "Rose", value: "#e11d48" },
  { label: "Emerald", value: "#059669" },
  { label: "Amber", value: "#d97706" },
  { label: "Sky", value: "#0284c7" },
  { label: "Slate", value: "#475569" },
];

const APP_VERSION = "1.0.0";
const BUILD_DATE = "2026-05-21";

export default function SettingsPage() {
  const [activeSection, setActiveSection] = useState("Hiển thị");
  const [saved, setSaved] = useState(false);
  const [unsaved, setUnsaved] = useState(false);
  const [importError, setImportError] = useState("");
  const fileInputRef = useRef(null);

  // Tải settings từ localStorage khi mount
  const [settings, setSettings] = useState(() => loadSettings());

  // Áp dụng settings khi mount lần đầu
  useEffect(() => {
    applySettings(settings);
  }, []);

  // Tự động xin quyền Notification nếu bật desktopNotif
  useEffect(() => {
    if (settings.desktopNotif && "Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }
  }, [settings.desktopNotif]);

  const update = (key, val) => {
    const next = { ...settings, [key]: val };
    setSettings(next);
    setUnsaved(true);
    // Preview ngay một số settings
    if (["theme", "fontSize", "compactMode", "showAnimations", "primaryColor"].includes(key)) {
      applySettings(next);
    }
  };

  const handleSave = () => {
    saveSettings(settings);
    applySettings(settings);
    setSaved(true);
    setUnsaved(false);
    setTimeout(() => setSaved(false), 3000);
  };

  const handleReset = () => {
    if (window.confirm("Đặt lại toàn bộ cài đặt về mặc định?\nThao tác này không thể hoàn tác.")) {
      resetSettings();
      const defaults = { ...DEFAULT_SETTINGS };
      setSettings(defaults);
      applySettings(defaults);
      setUnsaved(false);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    }
  };

  // Xuất cài đặt ra file JSON
  const handleExport = () => {
    const blob = new Blob([JSON.stringify(settings, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `viet-restaurant-settings-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Nhập cài đặt từ file JSON
  const handleImport = (e) => {
    setImportError("");
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const imported = JSON.parse(ev.target.result);
        const merged = { ...DEFAULT_SETTINGS, ...imported };
        setSettings(merged);
        applySettings(merged);
        setUnsaved(true);
        alert("Nhập cài đặt thành công! Nhấn 'Lưu cài đặt' để xác nhận.");
      } catch {
        setImportError("File không hợp lệ. Vui lòng chọn file JSON đúng định dạng.");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  // Test âm thanh
  const handleTestSound = () => {
    playAlertSound(settings.alertSound, settings.alertVolume);
  };

  // Test desktop notification
  const handleTestNotif = () => {
    if (!("Notification" in window)) return alert("Trình duyệt không hỗ trợ thông báo!");
    if (Notification.permission === "granted") {
      new Notification("VIETRestaurant — Test Thông báo", {
        body: "Đây là thông báo thử nghiệm từ hệ thống.",
        icon: "/favicon.ico",
      });
    } else {
      Notification.requestPermission().then((p) => {
        if (p === "granted") handleTestNotif();
        else alert("Bạn đã từ chối quyền thông báo. Vui lòng cho phép trong cài đặt trình duyệt.");
      });
    }
  };

  const notifPermission = "Notification" in window ? Notification.permission : "unsupported";

  return (
    <div className="sp-wrapper sp-fade-in">
      <div className="sp-header">
        <div className="sp-header-title">
          <span className="sp-header-icon"><Settings size={16} /></span>
          <div>
            <h2>Cài đặt hệ thống</h2>
            {unsaved && <span className="sp-unsaved-badge">• Có thay đổi chưa lưu</span>}
          </div>
        </div>
        <div className="sp-header-actions">
          <button className="sp-btn-import" onClick={() => fileInputRef.current?.click()} title="Nhập cài đặt từ file">
            <Upload size={13} /> Nhập
          </button>
          <input ref={fileInputRef} type="file" accept=".json" style={{ display: "none" }} onChange={handleImport} />
          <button className="sp-btn-export" onClick={handleExport} title="Xuất cài đặt ra file">
            <Download size={13} /> Xuất
          </button>
          <button className="sp-btn-reset" onClick={handleReset}>
            <RotateCcw size={13} /> Đặt lại mặc định
          </button>
          <button className={`sp-btn-save ${unsaved ? "pulse" : ""}`} onClick={handleSave}>
            <Save size={13} />
            {saved ? "Đã lưu ✓" : "Lưu cài đặt"}
          </button>
        </div>
      </div>

      {saved && (
        <div className="sp-toast-success">
          <CheckCircle size={14} /> Cài đặt đã được lưu thành công và áp dụng ngay!
        </div>
      )}
      {importError && (
        <div className="sp-toast-error">
          <AlertTriangle size={14} /> {importError}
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
              {s === "Về ứng dụng" && <Info size={14} />}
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
              <h3 className="sp-section-title"><Monitor size={15} /> Hiển thị &amp; Giao diện</h3>

              {/* Chủ đề */}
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

              {/* Màu chủ đạo */}
              <div className="sp-group">
                <label className="sp-group-label"><Palette size={11} /> Màu chủ đạo</label>
                <div className="sp-color-grid">
                  {COLOR_PRESETS.map((c) => (
                    <button
                      key={c.value}
                      className={`sp-color-dot ${settings.primaryColor === c.value ? "active" : ""}`}
                      style={{ background: c.value }}
                      title={c.label}
                      onClick={() => update("primaryColor", c.value)}
                    />
                  ))}
                  <input
                    type="color"
                    value={settings.primaryColor}
                    onChange={(e) => update("primaryColor", e.target.value)}
                    className="sp-color-custom"
                    title="Chọn màu tùy chỉnh"
                  />
                </div>
                <p className="sp-color-hint">Màu hiện tại: <strong style={{ color: settings.primaryColor }}>{settings.primaryColor}</strong></p>
              </div>

              {/* Cỡ chữ */}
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
                      {v === "small" ? "Nhỏ (12px)" : v === "medium" ? "Vừa (14px)" : "Lớn (16px)"}
                    </label>
                  ))}
                </div>
              </div>

              {/* Chế độ gọn */}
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

              {/* Animations */}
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

              {/* Preview live */}
              <div className="sp-preview-box">
                <p className="sp-preview-label"><Eye size={12} /> Preview giao diện (áp dụng ngay)</p>
                <div className="sp-preview-bar" style={{ background: settings.primaryColor }}>
                  <span>Header · {settings.theme === "dark" ? "Tối" : settings.theme === "system" ? "Hệ thống" : "Sáng"} · Font {settings.fontSize}</span>
                </div>
              </div>
            </div>
          )}

          {/* ===== THÔNG BÁO ===== */}
          {activeSection === "Thông báo" && (
            <div className="sp-section sp-anim">
              <h3 className="sp-section-title"><Bell size={15} /> Cài đặt thông báo</h3>

              {/* Âm thanh */}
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
                <>
                  <div className="sp-select-row">
                    <label><Volume2 size={13} /> Loại âm thanh</label>
                    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                      <select value={settings.alertSound} onChange={(e) => update("alertSound", e.target.value)}>
                        <option value="bell">🔔 Chuông (Bell)</option>
                        <option value="chime">🎵 Chime</option>
                        <option value="ding">✨ Ding</option>
                        <option value="pop">💬 Pop</option>
                      </select>
                      <button className="sp-btn-test" onClick={handleTestSound} title="Nghe thử">
                        <Play size={12} /> Thử
                      </button>
                    </div>
                  </div>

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
                </>
              )}

              {/* Desktop Notification */}
              <div className="sp-toggle-row">
                <div>
                  <p className="sp-toggle-label">Thông báo trình duyệt</p>
                  <p className="sp-toggle-desc">
                    Hiển thị popup thông báo trên màn hình
                    {notifPermission === "denied" && <span className="sp-warn-badge"> ⚠ Đã bị chặn — vào cài đặt trình duyệt để cho phép</span>}
                    {notifPermission === "granted" && <span className="sp-ok-badge"> ✓ Đã được phép</span>}
                  </p>
                </div>
                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  {settings.desktopNotif && (
                    <button className="sp-btn-test" onClick={handleTestNotif} title="Gửi thông báo thử">
                      <Play size={12} /> Thử
                    </button>
                  )}
                  <button
                    className={`sp-toggle ${settings.desktopNotif ? "on" : ""}`}
                    onClick={() => update("desktopNotif", !settings.desktopNotif)}
                  />
                </div>
              </div>

              <div className="sp-divider" />
              <p className="sp-sub-label">Loại thông báo</p>

              {[
                { key: "kitchenAlert", label: "Bếp xong món", desc: "Thông báo khi bếp hoàn thành một món" },
                { key: "paymentAlert", label: "Yêu cầu thanh toán", desc: "Khi khách yêu cầu tính tiền" },
                { key: "orderAlert", label: "Đơn mới được tạo", desc: "Khi nhân viên gửi đơn xuống bếp" },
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

              {/* Tên nhà hàng */}
              <div className="sp-input-row">
                <label>🏠 Tên nhà hàng</label>
                <input
                  type="text"
                  value={settings.restaurantName}
                  onChange={(e) => update("restaurantName", e.target.value)}
                  placeholder="VD: VIETRestaurant"
                  className="sp-text-input"
                />
              </div>

              {/* Tiền tố bàn */}
              <div className="sp-input-row">
                <label>🍽 Tiền tố tên bàn</label>
                <input
                  type="text"
                  value={settings.tablePrefix}
                  onChange={(e) => update("tablePrefix", e.target.value)}
                  placeholder="VD: Bàn, Table, Mesa"
                  className="sp-text-input"
                />
              </div>

              {/* Footer hóa đơn */}
              <div className="sp-input-row">
                <label>🧾 Chân hóa đơn</label>
                <input
                  type="text"
                  value={settings.receiptFooter}
                  onChange={(e) => update("receiptFooter", e.target.value)}
                  placeholder="VD: Cảm ơn quý khách! Hẹn gặp lại."
                  className="sp-text-input"
                />
              </div>

              <div className="sp-divider" />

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
                  <option value="Asia/Tokyo">GMT+9 — Tokyo</option>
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
                <label><Clock size={13} /> Định dạng giờ</label>
                <select value={settings.timeFormat} onChange={(e) => update("timeFormat", e.target.value)}>
                  <option value="24h">24 giờ (14:30)</option>
                  <option value="12h">12 giờ (2:30 PM)</option>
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

              {/* Xem trước ngày giờ theo cài đặt */}
              <div className="sp-preview-box">
                <p className="sp-preview-label"><Eye size={12} /> Preview ngày giờ theo định dạng đã chọn</p>
                <p className="sp-preview-time">
                  {(() => {
                    const now = new Date();
                    const d = String(now.getDate()).padStart(2, "0");
                    const m = String(now.getMonth() + 1).padStart(2, "0");
                    const y = now.getFullYear();
                    const h24 = String(now.getHours()).padStart(2, "0");
                    const min = String(now.getMinutes()).padStart(2, "0");
                    const h12 = now.getHours() % 12 || 12;
                    const ampm = now.getHours() >= 12 ? "PM" : "AM";

                    const dateStr = settings.dateFormat
                      .replace("DD", d).replace("MM", m).replace("YYYY", y);
                    const timeStr = settings.timeFormat === "12h"
                      ? `${h12}:${min} ${ampm}`
                      : `${h24}:${min}`;
                    return `${dateStr} — ${timeStr}`;
                  })()}
                </p>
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

              <div className="sp-select-row">
                <label><Clock size={13} /> Tự động khóa màn hình sau</label>
                <select value={settings.autoLock} onChange={(e) => update("autoLock", e.target.value)}>
                  <option value="0">Không tự động khóa</option>
                  <option value="5">5 phút không thao tác</option>
                  <option value="10">10 phút không thao tác</option>
                  <option value="30">30 phút không thao tác</option>
                </select>
              </div>

              {/* Whitelist IP */}
              <div className="sp-input-row">
                <label><Shield size={13} /> IP được phép truy cập (mỗi dòng 1 IP)</label>
                <textarea
                  value={settings.ipWhitelist}
                  onChange={(e) => update("ipWhitelist", e.target.value)}
                  placeholder={"192.168.1.0/24\n10.0.0.1"}
                  className="sp-textarea"
                  rows={3}
                />
                <p className="sp-toggle-desc">Để trống = cho phép tất cả. Chỉ áp dụng khi hệ thống hỗ trợ.</p>
              </div>

              <div className="sp-info-box">
                <Shield size={14} />
                <p>Các cài đặt bảo mật sẽ có hiệu lực ngay sau khi lưu. Một số thay đổi yêu cầu đăng nhập lại.</p>
              </div>
            </div>
          )}

          {/* ===== VỀ ỨNG DỤNG ===== */}
          {activeSection === "Về ứng dụng" && (
            <div className="sp-section sp-anim">
              <h3 className="sp-section-title"><Info size={15} /> Về ứng dụng</h3>

              <div className="sp-about-hero">
                <div className="sp-about-logo">🍽️</div>
                <div>
                  <p className="sp-about-name">{settings.restaurantName}</p>
                  <p className="sp-about-desc">Hệ thống quản lý nhà hàng toàn diện</p>
                </div>
              </div>

              <div className="sp-about-grid">
                {[
                  { label: "Phiên bản", value: `v${APP_VERSION}` },
                  { label: "Ngày build", value: BUILD_DATE },
                  { label: "Nền tảng", value: "React + Spring Boot" },
                  { label: "Giao thức RT", value: "WebSocket / Socket.IO" },
                  { label: "Cơ sở dữ liệu", value: "MySQL" },
                  { label: "Triển khai", value: "Localhost / Docker" },
                ].map(({ label, value }) => (
                  <div key={label} className="sp-about-row">
                    <span className="sp-about-key">{label}</span>
                    <span className="sp-about-val">{value}</span>
                  </div>
                ))}
              </div>

              <div className="sp-divider" />

              <p className="sp-sub-label">Cài đặt đang lưu trữ</p>
              <div className="sp-storage-info">
                <p>📦 Kích thước dữ liệu cài đặt: <strong>{new Blob([JSON.stringify(settings)]).size} bytes</strong></p>
                <p>🗝 Khoá lưu trữ: <code>viet_restaurant_settings</code></p>
                <p>📍 Vị trí: <code>localStorage</code> của trình duyệt này</p>
              </div>

              <div className="sp-about-actions">
                <button className="sp-btn-export" onClick={handleExport}>
                  <Download size={13} /> Xuất file cài đặt (.json)
                </button>
                <button className="sp-btn-import" onClick={() => fileInputRef.current?.click()}>
                  <Upload size={13} /> Nhập file cài đặt
                </button>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
