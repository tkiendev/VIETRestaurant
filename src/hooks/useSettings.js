/**
 * useSettings.js
 * Hook quản lý cài đặt hệ thống — đọc/ghi localStorage
 * và áp dụng thiết lập lên DOM ngay lập tức.
 */

const DEFAULT_SETTINGS = {
  // Hiển thị
  theme: "light",
  fontSize: "medium",
  compactMode: false,
  showAnimations: true,
  sidebarCollapsed: false,
  primaryColor: "#4f46e5",

  // Thông báo
  soundEnabled: true,
  desktopNotif: false,
  kitchenAlert: true,
  paymentAlert: true,
  lowStockAlert: true,
  orderAlert: true,
  alertVolume: 70,
  alertSound: "bell",      // bell | chime | ding | pop

  // Hệ thống
  language: "vi",
  timezone: "Asia/Ho_Chi_Minh",
  dateFormat: "DD/MM/YYYY",
  timeFormat: "24h",
  currency: "VND",
  autoRefreshInterval: "30",
  sessionTimeout: "60",
  receiptFooter: "Cảm ơn quý khách! Hẹn gặp lại.",
  restaurantName: "VIETRestaurant",
  tablePrefix: "Bàn",

  // Bảo mật
  twoFactor: false,
  loginHistory: true,
  rememberDevice: true,
  autoLock: "0",
  ipWhitelist: "",
};

const STORAGE_KEY = "viet_restaurant_settings";

/** Đọc settings từ localStorage, merge với DEFAULT để đảm bảo đủ keys */
export function loadSettings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

/** Lưu toàn bộ settings vào localStorage */
export function saveSettings(settings) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
}

/** Xóa cài đặt, trở về mặc định */
export function resetSettings() {
  localStorage.removeItem(STORAGE_KEY);
}

/**
 * Áp dụng tất cả settings lên DOM:
 * - Theme (light/dark) qua data-theme attribute trên <html>
 * - Font size qua CSS variable --base-font-size
 * - Compact mode qua class trên <html>
 * - Animations qua class trên <html>
 * - Primary color qua CSS variable --primary
 * - Sidebar collapsed qua class trên <html>
 */
export function applySettings(settings) {
  const root = document.documentElement;

  // 1. Theme
  root.setAttribute("data-theme", settings.theme === "system"
    ? (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light")
    : settings.theme
  );

  // 2. Font size
  const fontSizeMap = { small: "12px", medium: "14px", large: "16px" };
  root.style.setProperty("--base-font-size", fontSizeMap[settings.fontSize] || "14px");

  // 3. Compact mode
  root.classList.toggle("compact-mode", !!settings.compactMode);

  // 4. Animations
  root.classList.toggle("no-animations", !settings.showAnimations);

  // 5. Primary color
  if (settings.primaryColor) {
    root.style.setProperty("--primary", settings.primaryColor);
    // Derive light variant
    root.style.setProperty("--primary-light", settings.primaryColor + "20");
  }

  // 6. Sidebar collapsed
  root.classList.toggle("sidebar-collapsed", !!settings.sidebarCollapsed);
}

/** Phát âm thanh thông báo test */
export function playAlertSound(soundName = "bell", volume = 70) {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    gain.gain.value = volume / 200;

    const soundMap = {
      bell:  [880, 0.3],
      chime: [1046, 0.4],
      ding:  [1318, 0.2],
      pop:   [660, 0.15],
    };
    const [freq, dur] = soundMap[soundName] || soundMap.bell;
    osc.type = "sine";
    osc.frequency.value = freq;
    osc.start();
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
    osc.stop(ctx.currentTime + dur);
  } catch (e) {
    console.warn("Audio not supported:", e);
  }
}

export { DEFAULT_SETTINGS, STORAGE_KEY };
