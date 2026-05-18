import React, { useState, useEffect } from "react";
import {
  ShieldCheck,
  Trash2,
  Save,
  X,
  UserSquare,
  ShieldAlert,
  Settings,
  Plus,
  Pencil,
  Eye,
  Phone,
  Mail,
  MapPin,
  Lock,
  Camera,
  KeyRound,
} from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { API_URL } from "../../config/api";
import "./StaffPage.css";

export default function StaffPage() {
  const { authFetch } = useAuth();

  // --- 1. DỮ LIỆU NHÂN VIÊN ---
  const [staffs, setStaffs] = useState([]);
  const [dbRoles, setDbRoles] = useState([]); // from API
  const [loading, setLoading] = useState(true);

  // --- 2. MA TRẬN QUYỀN HẠN ---
  const [rolePermissions, setRolePermissions] = useState({
    Admin: {
      "Thực đơn": ["Xem", "Thêm", "Sửa", "Xóa"],
      "Bàn ăn": ["Xem", "Thêm", "Sửa", "Xóa"],
      "Nhân sự": ["Xem", "Thêm", "Sửa", "Xóa"],
    },
    ThuNgan: {
      "Thực đơn": ["Xem"],
      "Bàn ăn": ["Xem"],
      "Hóa đơn": ["Xem", "Thêm", "Sửa"],
    },
    Order: { "Thực đơn": ["Xem"], "Bàn ăn": ["Xem", "Sửa"] },
  });

  const allFeatures = ["Thực đơn", "Hóa đơn", "Bàn ăn", "Nhân sự", "Báo cáo"];
  const allActions = ["Xem", "Thêm", "Sửa", "Xóa"];

  // --- 3. STATES QUẢN LÝ GIAO DIỆN ---
  const [selectedRole, setSelectedRole] = useState("Admin");
  const [modal, setModal] = useState({ isOpen: false, type: "", data: null });
  const [formData, setFormData] = useState({
    username: "",
    fullName: "",
    password: "",
    roleID: 4, // default 4 (order)
    phone: "",
    email: "",
    address: "",
    avatar: "",
  });

  // FETCH DATA
  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [empRes, roleRes] = await Promise.all([
        authFetch(`${API_URL}/employees`),
        authFetch(`${API_URL}/employees/roles`),
      ]);

      const emps = await empRes.json();
      const roles = await roleRes.json();

      setDbRoles(roles);

      const formattedStaffs = emps.map((e) => ({
        id: e.user.userID,
        username: e.account?.username || "",
        fullName: e.user.fullName,
        role: e.roleName || "Chưa phân quyền",
        roleID: e.account?.roleID,
        phone: e.user.phone || "",
        email: e.user.email || "",
        address: e.user.address || "",
        isActive: e.account?.isActive,
        avatar: `https://api.dicebear.com/7.x/initials/svg?seed=${e.user.fullName}`,
      }));

      setStaffs(formattedStaffs);
    } catch (err) {
      console.error("Fetch data error", err);
    } finally {
      setLoading(false);
    }
  };

  // --- 4. LOGIC XỬ LÝ ---
  const togglePermission = (feature, action) => {
    const current = rolePermissions[selectedRole]?.[feature] || [];
    const updated = current.includes(action)
      ? current.filter((a) => a !== action)
      : [...current, action];
    setRolePermissions({
      ...rolePermissions,
      [selectedRole]: { ...rolePermissions[selectedRole], [feature]: updated },
    });
  };

  const openModal = (type, data = null) => {
    setModal({ isOpen: true, type, data });
    if (data) {
      setFormData({ ...data, password: "" });
    } else {
      setFormData({
        username: "",
        fullName: "",
        password: "",
        roleID: dbRoles.length > 0 ? dbRoles[0].roleID : 4,
        phone: "",
        email: "",
        address: "",
        avatar: "",
      });
    }
  };

  const handleSaveStaff = async (e) => {
    e.preventDefault();
    try {
      if (modal.type === "add") {
        const res = await authFetch(`${API_URL}/employees`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData),
        });
        if (!res.ok) throw new Error(await res.text());
      } else {
        const res = await authFetch(`${API_URL}/employees/${modal.data.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData),
        });
        if (!res.ok) throw new Error(await res.text());
      }
      setModal({ isOpen: false, type: "", data: null });
      fetchData();
      alert("Lưu thành công");
    } catch (error) {
      alert("Lỗi: " + error.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Bạn có chắc chắn xóa nhân viên này?")) return;
    try {
      const res = await authFetch(`${API_URL}/employees/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        fetchData();
      } else {
        alert(await res.text());
      }
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="vr-staff-container vr-fade-in">
      {/* SIDEBAR: DANH SÁCH TÀI KHOẢN */}
      <div className="vr-staff-sidebar">
        <div className="vr-sidebar-header">
          <div className="vr-title-group">
            <UserSquare size={16} className="vr-text-primary" />
            <h3>Nhân sự ({staffs.length})</h3>
          </div>
          <button
            className="vr-btn-circle-add"
            onClick={() => openModal("add")}
          >
            <Plus size={14} />
          </button>
        </div>

        <div className="vr-staff-list vr-scrollbar">
          {loading ? (
            <p>Đang tải...</p>
          ) : (
            staffs.map((s) => (
              <div key={s.id} className="vr-staff-card">
                <img
                  src={
                    s.avatar ||
                    `https://api.dicebear.com/7.x/initials/svg?seed=${s.fullName}`
                  }
                  alt="avt"
                  className="vr-staff-img"
                />
                <div
                  className="vr-staff-brief"
                  onClick={() => openModal("view", s)}
                >
                  <strong>{s.fullName}</strong>
                  <span className={`vr-tag tag-${s.role.toLowerCase()}`}>
                    {s.role}
                  </span>
                </div>
                <div className="vr-staff-ops">
                  <Pencil size={12} onClick={() => openModal("edit", s)} />
                  <Trash2
                    size={12}
                    className="vr-text-danger"
                    onClick={() => handleDelete(s.id)}
                  />
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* MAIN: MA TRẬN PHÂN QUYỀN */}
      <div className="vr-permission-matrix">
        <div className="vr-matrix-header">
          <div className="vr-role-picker">
            <ShieldCheck size={16} />
            <span>Quyền hạn nhóm:</span>
            <select
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value)}
            >
              {dbRoles.map((r) => (
                <option key={r.roleName} value={r.roleName}>
                  {r.roleName}
                </option>
              ))}
            </select>
          </div>
          <button
            className="vr-btn-save-matrix"
            onClick={() => alert("Đã lưu thiết lập quyền!")}
          >
            <Save size={14} /> Lưu cấu hình
          </button>
        </div>

        <div className="vr-matrix-body vr-scrollbar">
          <table className="vr-perm-table">
            <thead>
              <tr>
                <th className="vr-text-left">Tính năng hệ thống</th>
                {allActions.map((a) => (
                  <th key={a}>{a}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {allFeatures.map((feature) => (
                <tr key={feature}>
                  <td className="vr-feature-cell">
                    <Settings size={10} /> {feature}
                  </td>
                  {allActions.map((action) => (
                    <td key={action} className="vr-text-center">
                      <label className="vr-custom-checkbox">
                        <input
                          type="checkbox"
                          checked={
                            rolePermissions[selectedRole]?.[feature]?.includes(
                              action,
                            ) || false
                          }
                          onChange={() => togglePermission(feature, action)}
                        />
                        <span className="vr-check-mark"></span>
                      </label>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <div className="vr-matrix-note">
            <ShieldAlert size={14} />
            <p>
              Cảnh báo: Thay đổi quyền sẽ áp dụng cho tất cả nhân viên thuộc
              nhóm <strong>{selectedRole}</strong>.
            </p>
          </div>
        </div>
      </div>

      {/* --- MODAL LAYER --- */}
      {modal.isOpen && (
        <div className="vr-modal-overlay">
          <div
            className={`vr-modal-box ${modal.type === "view" ? "mode-view" : ""}`}
          >
            <div className="vr-modal-header">
              <h4>
                {modal.type === "add"
                  ? "Thêm nhân viên"
                  : modal.type === "edit"
                    ? "Sửa hồ sơ"
                    : "Hồ sơ nhân viên"}
              </h4>
              <button
                onClick={() =>
                  setModal({ isOpen: false, type: "", data: null })
                }
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSaveStaff} className="vr-modal-form">
              <div className="vr-modal-avatar-area">
                <div className="vr-avatar-circle">
                  <img
                    src={
                      formData.avatar ||
                      `https://api.dicebear.com/7.x/initials/svg?seed=${formData.fullName || "User"}`
                    }
                    alt="preview"
                  />
                  {modal.type !== "view" && (
                    <label className="vr-avatar-upload-btn">
                      <Camera size={12} />
                      <input
                        type="text"
                        placeholder="Dán URL ảnh..."
                        value={formData.avatar}
                        onChange={(e) =>
                          setFormData({ ...formData, avatar: e.target.value })
                        }
                      />
                    </label>
                  )}
                </div>
              </div>

              <div className="vr-modal-divider">
                <span>
                  <KeyRound size={10} /> Tài khoản
                </span>
              </div>
              <div className="vr-form-row">
                <div className="vr-input-group">
                  <label>Tên đăng nhập</label>
                  <input
                    type="text"
                    disabled={modal.type !== "add"}
                    value={formData.username}
                    onChange={(e) =>
                      setFormData({ ...formData, username: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="vr-input-group">
                  <label>Mật khẩu</label>
                  <input
                    type="password"
                    disabled={modal.type === "view"}
                    value={formData.password}
                    onChange={(e) =>
                      setFormData({ ...formData, password: e.target.value })
                    }
                    placeholder="********"
                    required={modal.type === "add"}
                  />
                </div>
              </div>

              <div className="vr-modal-divider">
                <span>
                  <UserSquare size={10} /> Cá nhân
                </span>
              </div>
              <div className="vr-form-row">
                <div className="vr-input-group">
                  <label>Họ và tên</label>
                  <input
                    type="text"
                    disabled={modal.type === "view"}
                    value={formData.fullName}
                    onChange={(e) =>
                      setFormData({ ...formData, fullName: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="vr-input-group">
                  <label>Vai trò</label>
                  <select
                    disabled={modal.type === "view"}
                    value={formData.roleID}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        roleID: parseInt(e.target.value),
                      })
                    }
                  >
                    {dbRoles.map((r) => (
                      <option key={r.roleID} value={r.roleID}>
                        {r.roleName}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="vr-form-row">
                <div className="vr-input-group">
                  <label>Số điện thoại</label>
                  <input
                    type="text"
                    disabled={modal.type === "view"}
                    value={formData.phone}
                    onChange={(e) =>
                      setFormData({ ...formData, phone: e.target.value })
                    }
                  />
                </div>
                <div className="vr-input-group">
                  <label>Email</label>
                  <input
                    type="email"
                    disabled={modal.type === "view"}
                    value={formData.email}
                    onChange={(e) =>
                      setFormData({ ...formData, email: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="vr-input-group">
                <label>Địa chỉ</label>
                <input
                  type="text"
                  disabled={modal.type === "view"}
                  value={formData.address}
                  onChange={(e) =>
                    setFormData({ ...formData, address: e.target.value })
                  }
                />
              </div>

              {modal.type !== "view" && (
                <div className="vr-modal-footer">
                  <button type="submit" className="vr-btn-submit">
                    Lưu dữ liệu
                  </button>
                </div>
              )}
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
