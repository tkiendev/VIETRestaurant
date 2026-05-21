import React, { useState } from "react";
import {
  User,
  Phone,
  Mail,
  MapPin,
  Lock,
  Eye,
  EyeOff,
  Save,
  CheckCircle,
  AlertCircle,
  Shield,
  Camera,
} from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { API_URL } from "../../config/api";
import "./ProfilePage.css";

export default function ProfilePage() {
  const { user, authFetch, role } = useAuth();

  const [profileForm, setProfileForm] = useState({
    fullName: user?.fullName || "",
    phone: user?.phone || "",
    email: user?.email || "",
    address: user?.address || "",
  });

  const [pwForm, setPwForm] = useState({
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [profileMsg, setProfileMsg] = useState(null);
  const [pwMsg, setPwMsg] = useState(null);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPw, setSavingPw] = useState(false);

  const roleLabel = {
    admin: "Quản trị viên",
    "thu ngân": "Thu ngân",
    bếp: "Bếp / Chef",
    order: "Phục vụ",
  }[role] || role;

  const roleColor = {
    admin: "#7c3aed",
    "thu ngân": "#0ea5e9",
    bếp: "#f97316",
    order: "#10b981",
  }[role] || "#64748b";

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileMsg(null);
    try {
      const res = await authFetch(`${API_URL}/auth/profile`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profileForm),
      });
      const data = await res.json();
      if (data.success) {
        setProfileMsg({ type: "success", text: "Cập nhật hồ sơ thành công!" });
        // Cập nhật localStorage user
        const updatedUser = { ...user, ...profileForm };
        localStorage.setItem("user", JSON.stringify(updatedUser));
      } else {
        setProfileMsg({ type: "error", text: data.message || "Có lỗi xảy ra" });
      }
    } catch (err) {
      setProfileMsg({ type: "error", text: "Lỗi kết nối máy chủ" });
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePwSave = async (e) => {
    e.preventDefault();
    setPwMsg(null);
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      setPwMsg({ type: "error", text: "Mật khẩu xác nhận không khớp" });
      return;
    }
    if (pwForm.newPassword.length < 6) {
      setPwMsg({ type: "error", text: "Mật khẩu mới phải có ít nhất 6 ký tự" });
      return;
    }
    setSavingPw(true);
    try {
      const res = await authFetch(`${API_URL}/auth/change-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          oldPassword: pwForm.oldPassword,
          newPassword: pwForm.newPassword,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setPwMsg({ type: "success", text: "Đổi mật khẩu thành công!" });
        setPwForm({ oldPassword: "", newPassword: "", confirmPassword: "" });
      } else {
        setPwMsg({ type: "error", text: data.message || "Có lỗi xảy ra" });
      }
    } catch (err) {
      setPwMsg({ type: "error", text: "Lỗi kết nối máy chủ" });
    } finally {
      setSavingPw(false);
    }
  };

  const avatarSeed = profileForm.fullName || "User";
  const avatarUrl = `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(avatarSeed)}&backgroundColor=4f46e5`;

  return (
    <div className="pp-wrapper pp-fade-in">
      {/* HERO CARD */}
      <div className="pp-hero-card">
        <div className="pp-hero-bg" />
        <div className="pp-hero-content">
          <div className="pp-avatar-wrap">
            <img src={avatarUrl} alt="avatar" className="pp-avatar" />
            <div className="pp-avatar-badge">
              <Camera size={12} />
            </div>
          </div>
          <div className="pp-hero-info">
            <h2 className="pp-name">{user?.fullName || "Người dùng"}</h2>
            <span className="pp-role-tag" style={{ background: roleColor }}>
              {roleLabel}
            </span>
          </div>
        </div>
      </div>

      <div className="pp-grid">
        {/* CỘT TRÁI: THÔNG TIN CÁ NHÂN */}
        <div className="pp-card">
          <div className="pp-card-header">
            <span className="pp-card-icon indigo"><User size={14} /></span>
            <h3>Thông tin cá nhân</h3>
          </div>
          <form onSubmit={handleProfileSave} className="pp-form">
            <div className="pp-field">
              <label><User size={11} /> Họ và tên</label>
              <input
                type="text"
                value={profileForm.fullName}
                onChange={(e) => setProfileForm({ ...profileForm, fullName: e.target.value })}
                placeholder="Nguyễn Văn A"
                required
              />
            </div>
            <div className="pp-field">
              <label><Phone size={11} /> Số điện thoại</label>
              <input
                type="tel"
                value={profileForm.phone}
                onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                placeholder="0912 345 678"
              />
            </div>
            <div className="pp-field">
              <label><Mail size={11} /> Email</label>
              <input
                type="email"
                value={profileForm.email}
                onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                placeholder="email@example.com"
              />
            </div>
            <div className="pp-field">
              <label><MapPin size={11} /> Địa chỉ</label>
              <input
                type="text"
                value={profileForm.address}
                onChange={(e) => setProfileForm({ ...profileForm, address: e.target.value })}
                placeholder="123 Đường ABC, Quận 1"
              />
            </div>

            {profileMsg && (
              <div className={`pp-msg ${profileMsg.type}`}>
                {profileMsg.type === "success" ? <CheckCircle size={13} /> : <AlertCircle size={13} />}
                {profileMsg.text}
              </div>
            )}

            <button type="submit" className="pp-btn-save" disabled={savingProfile}>
              <Save size={13} />
              {savingProfile ? "Đang lưu..." : "Lưu thay đổi"}
            </button>
          </form>
        </div>

        {/* CỘT PHẢI: ĐỔI MẬT KHẨU */}
        <div className="pp-card">
          <div className="pp-card-header">
            <span className="pp-card-icon violet"><Shield size={14} /></span>
            <h3>Bảo mật tài khoản</h3>
          </div>
          <form onSubmit={handlePwSave} className="pp-form">
            {/* Mật khẩu cũ */}
            <div className="pp-field">
              <label><Lock size={11} /> Mật khẩu hiện tại</label>
              <div className="pp-pw-wrap">
                <input
                  type={showOld ? "text" : "password"}
                  value={pwForm.oldPassword}
                  onChange={(e) => setPwForm({ ...pwForm, oldPassword: e.target.value })}
                  placeholder="Nhập mật khẩu hiện tại"
                  required
                />
                <button type="button" className="pp-eye-btn" onClick={() => setShowOld(!showOld)}>
                  {showOld ? <EyeOff size={13} /> : <Eye size={13} />}
                </button>
              </div>
            </div>

            {/* Mật khẩu mới */}
            <div className="pp-field">
              <label><Lock size={11} /> Mật khẩu mới</label>
              <div className="pp-pw-wrap">
                <input
                  type={showNew ? "text" : "password"}
                  value={pwForm.newPassword}
                  onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
                  placeholder="Ít nhất 6 ký tự"
                  required
                />
                <button type="button" className="pp-eye-btn" onClick={() => setShowNew(!showNew)}>
                  {showNew ? <EyeOff size={13} /> : <Eye size={13} />}
                </button>
              </div>
              {/* Thanh độ mạnh mật khẩu */}
              {pwForm.newPassword && (
                <div className="pp-pw-strength">
                  <div
                    className={`pp-pw-bar ${
                      pwForm.newPassword.length < 6
                        ? "weak"
                        : pwForm.newPassword.length < 10
                        ? "medium"
                        : "strong"
                    }`}
                    style={{
                      width: `${Math.min((pwForm.newPassword.length / 12) * 100, 100)}%`,
                    }}
                  />
                  <span className="pp-pw-hint">
                    {pwForm.newPassword.length < 6
                      ? "Quá ngắn"
                      : pwForm.newPassword.length < 10
                      ? "Trung bình"
                      : "Mạnh ✓"}
                  </span>
                </div>
              )}
            </div>

            {/* Xác nhận mật khẩu */}
            <div className="pp-field">
              <label><Lock size={11} /> Xác nhận mật khẩu mới</label>
              <div className="pp-pw-wrap">
                <input
                  type={showConfirm ? "text" : "password"}
                  value={pwForm.confirmPassword}
                  onChange={(e) => setPwForm({ ...pwForm, confirmPassword: e.target.value })}
                  placeholder="Nhập lại mật khẩu mới"
                  required
                />
                <button type="button" className="pp-eye-btn" onClick={() => setShowConfirm(!showConfirm)}>
                  {showConfirm ? <EyeOff size={13} /> : <Eye size={13} />}
                </button>
              </div>
              {pwForm.confirmPassword && pwForm.newPassword !== pwForm.confirmPassword && (
                <p className="pp-mismatch">Mật khẩu không khớp</p>
              )}
            </div>

            {pwMsg && (
              <div className={`pp-msg ${pwMsg.type}`}>
                {pwMsg.type === "success" ? <CheckCircle size={13} /> : <AlertCircle size={13} />}
                {pwMsg.text}
              </div>
            )}

            <button type="submit" className="pp-btn-save violet" disabled={savingPw}>
              <Shield size={13} />
              {savingPw ? "Đang lưu..." : "Cập nhật mật khẩu"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
