import React, { useState, useMemo, useEffect } from "react";
import {
  Users,
  Plus,
  Pencil,
  Trash2,
  X,
  Search,
  Phone,
  Mail,
  MapPin,
  Receipt,
  Calendar,
  CreditCard,
  ChevronRight,
  UserPlus,
  Eye,
  TrendingUp,
  History,
} from "lucide-react";
import { API_URL } from "../../config/api";
import "./CustomerPage.css";

const API_CUSTOMERS_URL = `${API_URL}/customers`;

export default function CustomerPage() {
  // --- 1. DỮ LIỆU KHÁCH HÀNG ---
  const [customers, setCustomers] = useState([]);
  const [invoices, setInvoices] = useState([]);

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCustomerId, setSelectedCustomerId] = useState(null);
  const [modal, setModal] = useState({ isOpen: false, type: "", data: null });
  const [formData, setFormData] = useState({
    fullName: "",
    phone: "",
    email: "",
    address: "",
    avatar: "",
  });

  useEffect(() => {
    const fetchCustomers = async () => {
      try {
        const res = await fetch(API_CUSTOMERS_URL);
        const data = await res.json();
        const mapped = Array.isArray(data)
          ? data.map((user) => ({
              id: user.userID,
              fullName: user.fullName || "",
              phone: user.phone || "",
              email: user.email || "",
              address: user.address || "",
              avatar:
                user.fullName &&
                `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(user.fullName)}`,
              totalSpent: 0,
              visitCount: 0,
            }))
          : [];
        setCustomers(mapped);
        if (mapped.length > 0) {
          setSelectedCustomerId((prev) => prev || mapped[0].id);
        }
      } catch (error) {
        console.error("Lỗi tải danh sách khách hàng:", error);
      }
    };

    const fetchInvoices = async () => {
      try {
        const res = await fetch(`${API_URL}/bills/history`);
        const data = await res.json();
        if (Array.isArray(data)) {
          setInvoices(data);
        }
      } catch (error) {
        console.error("Lỗi tải hóa đơn khách hàng:", error);
      }
    };

    fetchCustomers();
    fetchInvoices();
  }, []);

  // Filter khách hàng
  const filteredCustomers = useMemo(() => {
    return customers.filter(
      (c) =>
        c.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.phone.includes(searchTerm),
    );
  }, [customers, searchTerm]);

  const activeCustomer = useMemo(
    () => customers.find((c) => c.id === selectedCustomerId),
    [customers, selectedCustomerId],
  );

  const customerInvoices = useMemo(
    () =>
      invoices.filter((invoice) => invoice.customerId === selectedCustomerId),
    [invoices, selectedCustomerId],
  );

  const totalSpent = useMemo(
    () =>
      customerInvoices.reduce((sum, invoice) => sum + (invoice.total || 0), 0),
    [customerInvoices],
  );

  const visitCount = customerInvoices.length;

  // Actions
  const openModal = (type, data = null) => {
    setModal({ isOpen: true, type, data });
    if (data) setFormData({ ...data });
    else
      setFormData({
        fullName: "",
        phone: "",
        email: "",
        address: "",
        avatar: "",
      });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const payload = {
      fullName: formData.fullName,
      phone: formData.phone,
      email: formData.email,
      address: formData.address,
    };

    try {
      if (modal.type === "add") {
        const res = await fetch(API_CUSTOMERS_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok || !data.success) throw new Error(data.message || "Lỗi lưu khách hàng");

        const user = data.customer;
        const newCust = {
          id: user.userID,
          fullName: user.fullName || "",
          phone: user.phone || "",
          email: user.email || "",
          address: user.address || "",
          avatar: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(user.fullName)}`,
          totalSpent: 0,
          visitCount: 0,
        };
        setCustomers([...customers, newCust]);
        setSelectedCustomerId(newCust.id);
      } else {
        const res = await fetch(`${API_CUSTOMERS_URL}/${modal.data.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok || !data.success) throw new Error(data.message || "Lỗi cập nhật khách hàng");

        const user = data.customer;
        setCustomers(
          customers.map((c) =>
            c.id === modal.data.id
              ? {
                  ...c,
                  fullName: user.fullName,
                  phone: user.phone,
                  email: user.email,
                  address: user.address,
                  avatar: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(user.fullName)}`,
                }
              : c
          )
        );
      }
      setModal({ isOpen: false, type: "", data: null });
    } catch (error) {
      console.error("Lỗi khi lưu khách hàng:", error);
      alert(error.message);
    }
  };

  const handleDeleteCustomer = async (id, fullName) => {
    if (window.confirm(`Bạn có chắc chắn muốn xóa khách hàng "${fullName}" không?`)) {
      try {
        const res = await fetch(`${API_CUSTOMERS_URL}/${id}`, {
          method: "DELETE",
        });
        const data = await res.json();
        if (!res.ok || !data.success) throw new Error(data.message || "Lỗi xóa khách hàng");

        const updatedCustomers = customers.filter((x) => x.id !== id);
        setCustomers(updatedCustomers);
        if (updatedCustomers.length > 0) {
          setSelectedCustomerId(updatedCustomers[0].id);
        } else {
          setSelectedCustomerId(null);
        }
      } catch (error) {
        console.error("Lỗi xóa khách hàng:", error);
        alert(error.message);
      }
    }
  };

  return (
    <div className="vr-customer-wrapper vr-fade-in">
      {/* SIDEBAR: DANH SÁCH KHÁCH HÀNG */}
      <div className="vr-customer-sidebar">
        <div className="vr-sidebar-header">
          <div className="vr-search-mini">
            <Search size={12} />
            <input
              type="text"
              placeholder="Tìm khách hàng..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button className="vr-btn-add-cust" onClick={() => openModal("add")}>
            <UserPlus size={14} />
          </button>
        </div>

        <div className="vr-customer-list vr-scrollbar">
          {filteredCustomers.map((c) => (
            <div
              key={c.id}
              className={`vr-customer-item ${selectedCustomerId === c.id ? "active" : ""}`}
              onClick={() => setSelectedCustomerId(c.id)}
            >
              <img src={c.avatar} alt="avt" className="vr-cust-avt-sm" />
              <div className="vr-cust-info-mini">
                <strong>{c.fullName}</strong>
                <span>{c.phone}</span>
              </div>
              <ChevronRight size={12} className="vr-arrow" />
            </div>
          ))}
        </div>
      </div>

      {/* CHI TIẾT & HÓA ĐƠN (BÊN PHẢI) */}
      <div className="vr-customer-detail-main">
        {activeCustomer ? (
          <div className="vr-detail-container vr-scrollbar">
            {/* Header hồ sơ */}
            <div className="vr-profile-header">
              <img
                src={activeCustomer.avatar}
                alt="avt-large"
                className="vr-cust-avt-lg"
              />
              <div className="vr-profile-title">
                <h2>{activeCustomer.fullName}</h2>
                <div className="vr-badge-group">
                  <span className="vr-id-badge">ID: #{activeCustomer.id}</span>
                  <span className="vr-rank-badge">Khách hàng Thân thiết</span>
                </div>
              </div>
              <div className="vr-profile-actions">
                <button
                  className="vr-btn-edit-cust"
                  onClick={() => openModal("edit", activeCustomer)}
                >
                  <Pencil size={12} /> Sửa
                </button>
                <button
                  className="vr-btn-del-cust"
                  onClick={() => handleDeleteCustomer(activeCustomer.id, activeCustomer.fullName)}
                >
                  <Trash2 size={12} /> Xóa
                </button>
              </div>
            </div>

            {/* Chỉ số nhanh */}
            <div className="vr-stats-grid-mini">
              <div className="vr-stat-box">
                <TrendingUp size={14} className="vr-text-primary" />
                <div>
                  <p>Tổng chi tiêu</p>
                  <strong>{totalSpent.toLocaleString()}đ</strong>
                </div>
              </div>
              <div className="vr-stat-box">
                <History size={14} className="vr-text-success" />
                <div>
                  <p>Số lần đến</p>
                  <strong>{visitCount} lần</strong>
                </div>
              </div>
              <div className="vr-stat-box">
                <MapPin size={14} className="vr-text-danger" />
                <div>
                  <p>Khu vực</p>
                  <strong>{activeCustomer.address}</strong>
                </div>
              </div>
            </div>

            {/* Lịch sử hóa đơn */}
            <div className="vr-invoice-history-section">
              <h3 className="vr-section-title-sm">
                <Receipt size={14} /> Lịch sử thanh toán
              </h3>
              <div className="vr-invoice-table-wrapper">
                <table className="vr-invoice-table">
                  <thead>
                    <tr>
                      <th>Mã đơn</th>
                      <th>Ngày thanh toán</th>
                      <th>Phương thức</th>
                      <th className="vr-text-right">Tổng tiền</th>
                    </tr>
                  </thead>
                  <tbody>
                    {customerInvoices.length > 0 ? (
                      customerInvoices.map((inv) => (
                        <tr key={inv.id}>
                          <td className="vr-font-black">{inv.id}</td>
                          <td className="vr-text-muted">{inv.time}</td>
                          <td>
                            <span className="vr-method-tag">
                              {inv.method === "cash"
                                ? "Tiền mặt"
                                : "Chuyển khoản"}
                            </span>
                          </td>
                          <td className="vr-text-right vr-font-black vr-text-primary">
                            {inv.total.toLocaleString()}đ
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td
                          colSpan="4"
                          className="vr-text-center vr-text-muted"
                        >
                          Chưa có lịch sử giao dịch
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        ) : (
          <div className="vr-empty-state">
            <Users size={48} opacity={0.1} />
            <p>Chọn một khách hàng để xem chi tiết</p>
          </div>
        )}
      </div>

      {/* --- MODAL THÊM/SỬA --- */}
      {modal.isOpen && (
        <div className="vr-modal-overlay">
          <div className="vr-modal-box">
            <div className="vr-modal-header">
              <h4>
                {modal.type === "add"
                  ? "Thêm khách hàng"
                  : "Cập nhật thông tin"}
              </h4>
              <button
                onClick={() =>
                  setModal({ isOpen: false, type: "", data: null })
                }
              >
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleSave} className="vr-modal-form">
              <div className="vr-input-group">
                <label>Họ và tên</label>
                <input
                  type="text"
                  value={formData.fullName}
                  onChange={(e) =>
                    setFormData({ ...formData, fullName: e.target.value })
                  }
                  required
                  placeholder="VD: Nguyễn Văn A"
                />
              </div>
              <div className="vr-form-row">
                <div className="vr-input-group">
                  <label>Số điện thoại</label>
                  <input
                    type="text"
                    value={formData.phone}
                    onChange={(e) =>
                      setFormData({ ...formData, phone: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="vr-input-group">
                  <label>Email</label>
                  <input
                    type="email"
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
                  value={formData.address}
                  onChange={(e) =>
                    setFormData({ ...formData, address: e.target.value })
                  }
                />
              </div>
              <div className="vr-input-group">
                <label>URL Avatar (không bắt buộc)</label>
                <input
                  type="text"
                  value={formData.avatar}
                  onChange={(e) =>
                    setFormData({ ...formData, avatar: e.target.value })
                  }
                />
              </div>
              <div className="vr-modal-footer">
                <button type="submit" className="vr-btn-submit">
                  Lưu khách hàng
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
