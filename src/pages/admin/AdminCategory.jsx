import React, { useState, useMemo, useEffect } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  Search,
  Coffee,
  X,
  AlertTriangle,
} from "lucide-react";
import { API_URL } from "../../config/api";
const API_CATEGORY_URL = `${API_URL}/categories`;
import "./AdminCategory.css"; // Dùng chung file CSS chuẩn của Admin

export default function CategoryPage() {
  // =========================================================================
  // 1. STATE QUẢN LÝ DỮ LIỆU
  // =========================================================================
  const [categories, setCategories] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");

  // Quản lý trạng thái các Cửa sổ (Modals)
  // type có thể là: 'add', 'edit', 'delete'
  const [modalConfig, setModalConfig] = useState({
    isOpen: false,
    type: "",
    data: null,
  });
  const [formData, setFormData] = useState({
    categoryId: null,
    categoryName: "",
  });

  // =========================================================================
  // 2. GỌI API LẤY DỮ LIỆU (HIỂN THỊ)
  // =========================================================================
  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await fetch(API_CATEGORY_URL);
      const data = await response.json();
      if (Array.isArray(data)) {
        setCategories(data);
      } else {
        console.error("Lỗi: Dữ liệu danh mục không hợp lệ", data);
        setCategories([]);
      }
    } catch (error) {
      console.error("Lỗi khi tải dữ liệu danh mục:", error);
      setCategories([]);
    }
  };

  // =========================================================================
  // 3. MỞ / ĐÓNG CÁC CỬA SỔ (MODALS)
  // =========================================================================
  const openModal = (type, category = null) => {
    if (type === "edit" && category) {
      setFormData({
        categoryId: category.categoryId,
        categoryName: category.categoryName,
      });
    } else if (type === "add") {
      setFormData({ categoryId: null, categoryName: "" });
    }
    setModalConfig({ isOpen: true, type, data: category });
  };

  const closeModal = () => {
    setModalConfig({ isOpen: false, type: "", data: null });
  };

  // =========================================================================
  // 4. XỬ LÝ LƯU (THÊM / SỬA) VÀ XÓA QUA API
  // =========================================================================
  const handleSave = async (e) => {
    e.preventDefault();
    if (!formData.categoryName.trim()) return;

    const payload = {
      categoryName: formData.categoryName,
    };

    try {
      if (modalConfig.type === "add") {
        // API Thêm mới
        await fetch(API_CATEGORY_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      } else if (modalConfig.type === "edit") {
        // API Cập nhật
        await fetch(`${API_CATEGORY_URL}/${formData.categoryId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      }

      // Tải lại dữ liệu sau khi lưu thành công
      fetchCategories();
      closeModal();
    } catch (error) {
      console.error("Lỗi khi lưu danh mục:", error);
      alert("Có lỗi xảy ra khi lưu danh mục!");
    }
  };

  const handleConfirmDelete = async () => {
    try {
      const response = await fetch(
        `${API_CATEGORY_URL}/${modalConfig.data.categoryId}`,
        {
          method: "DELETE",
        },
      );

      // Bắt mã lỗi 409 từ Backend nếu danh mục đang chứa món ăn
      if (response.status === 409) {
        alert("Không thể xóa danh mục này vì đang có món ăn thuộc danh mục.");
      } else if (!response.ok) {
        alert("Có lỗi xảy ra khi xóa danh mục!");
      } else {
        // Xóa thành công
        fetchCategories();
      }

      closeModal();
    } catch (error) {
      console.error("Lỗi khi xóa danh mục:", error);
      alert("Có lỗi xảy ra khi xóa danh mục!");
    }
  };

  // =========================================================================
  // 5. LỌC DỮ LIỆU HIỂN THỊ
  // =========================================================================
  const filteredCategories = useMemo(() => {
    if (!Array.isArray(categories)) return [];
    return categories.filter((cat) =>
      cat && (cat.categoryName || "").toLowerCase().includes(searchTerm.toLowerCase()),
    );
  }, [categories, searchTerm]);

  return (
    <div className="vr-admin-container">
      {/* TỔNG QUAN & TÌM KIẾM */}
      <div className="vr-panel">
        <div className="vr-panel-header" style={{ marginBottom: 12 }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <div className="vr-stat-icon vr-bg-indigo-light">
              <Coffee size={14} color="#4f46e5" />
            </div>
            <h2 className="vr-page-title">Quản lý Danh mục Món ăn</h2>
          </div>
          <button onClick={() => openModal("add")} className="vr-btn-primary">
            <Plus size={12} /> Thêm danh mục
          </button>
        </div>

        <div className="vr-toolbar">
          <div className="vr-search-box">
            <Search size={12} className="vr-text-muted" />
            <input
              type="text"
              placeholder="Tìm kiếm danh mục..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="vr-input-search"
            />
          </div>
        </div>
      </div>

      {/* BẢNG DỮ LIỆU */}
      <div className="vr-panel" style={{ flex: 1 }}>
        <div className="vr-panel-body vr-scrollbar">
          <table className="vr-table">
            <thead>
              <tr>
                <th width="10%" className="vr-text-center">
                  ID
                </th>
                <th width="70%">Tên danh mục</th>
                <th width="20%" className="vr-text-right">
                  Thao tác
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredCategories.length === 0 ? (
                <tr>
                  <td colSpan="3" className="vr-text-center vr-text-muted py-4">
                    Không tìm thấy danh mục nào.
                  </td>
                </tr>
              ) : (
                filteredCategories.map((cat) => (
                  <tr key={cat.categoryId}>
                    <td className="vr-text-center vr-text-muted vr-font-bold">
                      {/* Cắt ID nếu cần hiển thị đẹp */}#
                      {String(cat.categoryId).slice(-4)}
                    </td>
                    <td className="vr-font-bold">{cat.categoryName}</td>
                    <td className="vr-text-right">
                      <div className="vr-action-group">
                        <button
                          onClick={() => openModal("edit", cat)}
                          className="vr-action-btn edit"
                        >
                          <Pencil size={10} />
                        </button>
                        <button
                          onClick={() => openModal("delete", cat)}
                          className="vr-action-btn delete"
                        >
                          <Trash2 size={10} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
      {modalConfig.isOpen && (
        <div className="vr-modal-overlay">
          {/* 1. CỬA SỔ THÊM / SỬA */}
          {(modalConfig.type === "add" || modalConfig.type === "edit") && (
            <div className="vr-modal-content">
              <div className="vr-modal-header">
                <h3 className="vr-modal-title">
                  {modalConfig.type === "add"
                    ? "Thêm Danh Mục Mới"
                    : "Cập nhật Danh Mục"}
                </h3>
                <button onClick={closeModal} className="vr-modal-close">
                  <X size={14} />
                </button>
              </div>
              <form onSubmit={handleSave} className="vr-modal-body">
                <div className="vr-form-group">
                  <label>
                    Tên danh mục <span className="vr-text-danger">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.categoryName}
                    onChange={(e) =>
                      setFormData({ ...formData, categoryName: e.target.value })
                    }
                    className="vr-input"
                    placeholder="VD: Hải sản tươi sống"
                    required
                    autoFocus
                  />
                </div>
                <div className="vr-modal-footer" style={{ marginTop: "10px" }}>
                  <button
                    type="button"
                    onClick={closeModal}
                    className="vr-btn-cancel"
                  >
                    Hủy bỏ
                  </button>
                  <button type="submit" className="vr-btn-submit">
                    {modalConfig.type === "add" ? "Lưu danh mục" : "Cập nhật"}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* 2. CỬA SỔ XÁC NHẬN XÓA (DELETE CONFIRMATION) */}
          {modalConfig.type === "delete" && (
            <div className="vr-modal-content" style={{ maxWidth: "300px" }}>
              <div
                className="vr-modal-body"
                style={{
                  alignItems: "center",
                  textAlign: "center",
                  paddingTop: "24px",
                }}
              >
                <div
                  style={{
                    backgroundColor: "#ffe4e6",
                    padding: "12px",
                    borderRadius: "50%",
                    marginBottom: "8px",
                  }}
                >
                  <AlertTriangle size={24} color="#e11d48" />
                </div>
                <h3 className="vr-modal-title" style={{ fontSize: "0.85rem" }}>
                  Xóa danh mục này?
                </h3>
                <p
                  className="vr-text-muted"
                  style={{ fontSize: "0.6rem", marginTop: "4px" }}
                >
                  Bạn đang chuẩn bị xóa danh mục{" "}
                  <strong className="vr-text-main">
                    "{modalConfig.data?.categoryName}"
                  </strong>
                  . Hành động này không thể hoàn tác.
                </p>
              </div>
              <div
                className="vr-modal-footer"
                style={{
                  justifyContent: "center",
                  gap: "12px",
                  borderTop: "none",
                  paddingBottom: "20px",
                }}
              >
                <button
                  onClick={closeModal}
                  className="vr-btn-cancel"
                  style={{ width: "45%", justifyContent: "center" }}
                >
                  Hủy
                </button>
                <button
                  onClick={handleConfirmDelete}
                  className="vr-btn-submit"
                  style={{
                    width: "45%",
                    justifyContent: "center",
                    background: "#e11d48",
                    boxShadow: "0 2px 4px rgba(225, 29, 72, 0.2)",
                  }}
                >
                  Đồng ý Xóa
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
