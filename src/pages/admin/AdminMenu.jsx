import React, { useState, useMemo, useEffect } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { API_URL } from "../../config/api";
const API_MENU_URL = `${API_URL}/menu-items`;
import {
  Plus,
  Pencil,
  Trash2,
  Search,
  Filter,
  Image as ImageIcon,
  X,
} from "lucide-react";
import { formatMoney } from "../../utils/helpers";
import "./AdminDashboard.css";

export default function MenuPage() {
  const { authFetch } = useAuth();
  // =========================================================================
  // 1. STATE QUẢN LÝ DỮ LIỆU
  // =========================================================================
  const [menuItems, setMenuItems] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");

  const [modalConfig, setModalConfig] = useState({
    isOpen: false,
    type: "add",
  });

  const [allIngredients, setAllIngredients] = useState([]);

  const [formData, setFormData] = useState({
    menuItemId: null,
    itemName: "",
    categoryId: "",
    price: "",
    imageUrl: "",
    isAvailable: true,
    ingredients: [],
  });

  // =========================================================================
  // 2. TỰ ĐỘNG LẤY DANH MỤC TỪ DỮ LIỆU MENU
  // =========================================================================
  const categories = useMemo(() => {
    const uniqueList = [];
    const seenIds = new Set();

    if (Array.isArray(menuItems)) {
      menuItems.forEach((item) => {
        // Nếu ID danh mục chưa có trong Set thì thêm vào
        if (item && !seenIds.has(item.categoryId)) {
          seenIds.add(item.categoryId);
          uniqueList.push({
            id: item.categoryId,
            name: item.categoryName || `Danh mục ${item.categoryId}`,
          });
        }
      });
    }

    // Sắp xếp danh sách theo ID tăng dần
    return uniqueList.sort((a, b) => a.id - b.id);
  }, [menuItems]);

  // =========================================================================
  // 3. GỌI API LẤY DỮ LIỆU (HIỂN THỊ)
  // =========================================================================
  const fetchAllIngredients = async () => {
    try {
      const res = await authFetch(`${API_URL}/ingredients`);
      if (res.ok) {
        const data = await res.json();
        setAllIngredients(data);
      }
    } catch (e) {
      console.error("Lỗi lấy danh sách nguyên liệu:", e);
    }
  };

  useEffect(() => {
    fetchMenuItems();
    fetchAllIngredients();
  }, []);

  const fetchMenuItems = async () => {
    try {
      const response = await authFetch(API_MENU_URL);
      const data = await response.json();
      if (Array.isArray(data)) {
        setMenuItems(data);
      } else {
        console.error("Dữ liệu menu tải về không hợp lệ:", data);
        setMenuItems([]);
      }
    } catch (error) {
      console.error("Lỗi khi tải dữ liệu từ API:", error);
      setMenuItems([]);
    }
  };

  // Lọc dữ liệu theo tên món và danh mục
  const filteredItems = useMemo(() => {
    if (!Array.isArray(menuItems)) return [];
    return menuItems.filter((item) => {
      if (!item) return false;
      const matchSearch = item.itemName
        ? item.itemName.toLowerCase().includes(searchTerm.toLowerCase())
        : false;
      const matchCat =
        categoryFilter === "all" ||
        (item.categoryId && item.categoryId.toString() === categoryFilter);
      return matchSearch && matchCat;
    });
  }, [menuItems, searchTerm, categoryFilter]);

  // =========================================================================
  // 4. XỬ LÝ SỰ KIỆN (THÊM, SỬA, XÓA)
  // =========================================================================
  const openModal = (type, item = null) => {
    if (type === "edit" && item) {
      setFormData({
        menuItemId: item.menuItemId,
        itemName: item.itemName,
        categoryId: item.categoryId,
        price: item.price,
        imageUrl: item.imageUrl || "",
        isAvailable: item.isAvailable,
        ingredients: item.ingredients || [],
      });
    } else {
      setFormData({
        menuItemId: null,
        itemName: "",
        categoryId: categories.length > 0 ? categories[0].id : "",
        price: "",
        imageUrl: "",
        isAvailable: true,
        ingredients: [],
      });
    }
    setModalConfig({ isOpen: true, type });
  };

  const handleAddIngredientRow = () => {
    if (allIngredients.length === 0) {
      alert("Chưa có danh sách nguyên liệu nào!");
      return;
    }
    setFormData((prev) => ({
      ...prev,
      ingredients: [
        ...prev.ingredients,
        { ingredientId: allIngredients[0].IngredientID, quantity: "" },
      ],
    }));
  };

  const handleRemoveIngredientRow = (idx) => {
    setFormData((prev) => {
      const nextIngs = [...prev.ingredients];
      nextIngs.splice(idx, 1);
      return { ...prev, ingredients: nextIngs };
    });
  };

  const handleIngredientRowChange = (idx, field, value) => {
    setFormData((prev) => {
      const nextIngs = [...prev.ingredients];
      nextIngs[idx][field] = value;
      return { ...prev, ingredients: nextIngs };
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!formData.itemName || !formData.price || !formData.categoryId) {
      alert("Vui lòng nhập tên, giá và chọn danh mục!");
      return;
    }

    const payload = {
      itemName: formData.itemName,
      categoryId: parseInt(formData.categoryId),
      price: parseFloat(formData.price),
      imageUrl: formData.imageUrl || null,
      isAvailable: formData.isAvailable,
      ingredients: formData.ingredients.map((it) => ({
        ingredientId: parseInt(it.ingredientId),
        quantity: parseFloat(it.quantity) || 0,
      })),
    };

    try {
      if (modalConfig.type === "add") {
        await authFetch(API_MENU_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      } else {
        await authFetch(`${API_MENU_URL}/${formData.menuItemId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      }

      fetchMenuItems();
      setModalConfig({ isOpen: false, type: "add" });
    } catch (error) {
      console.error("Lỗi khi lưu dữ liệu:", error);
      alert("Có lỗi xảy ra khi lưu món ăn!");
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Bạn có chắc chắn muốn xóa món ăn này không?")) {
      try {
        await authFetch(`${API_MENU_URL}/${id}`, {
          method: "DELETE",
        });
        fetchMenuItems();
      } catch (error) {
        console.error("Lỗi khi xóa dữ liệu:", error);
        alert("Có lỗi xảy ra khi xóa món ăn!");
      }
    }
  };

  return (
    <div className="vr-admin-container">
      <div className="vr-panel">
        <div className="vr-panel-header" style={{ marginBottom: 12 }}>
          <h2 className="vr-page-title">Quản lý Thực đơn (Menu)</h2>
          <button onClick={() => openModal("add")} className="vr-btn-primary">
            <Plus size={12} /> Thêm món mới
          </button>
        </div>

        <div className="vr-toolbar">
          <div className="vr-search-box">
            <Search size={12} className="vr-text-muted" />
            <input
              type="text"
              placeholder="Tìm kiếm tên món..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="vr-input-search"
            />
          </div>
          <div className="vr-filter-box">
            <Filter size={12} className="vr-text-muted" />
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="vr-select-filter"
            >
              <option value="all">Tất cả danh mục</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="vr-panel" style={{ flex: 1 }}>
        <div className="vr-panel-body vr-scrollbar">
          <table className="vr-table">
            <thead>
              <tr>
                <th width="8%" className="vr-text-center">
                  Ảnh
                </th>
                <th width="35%">Tên món ăn</th>
                <th width="15%">Danh mục</th>
                <th width="15%" className="vr-text-right">
                  Giá bán
                </th>
                <th width="15%" className="vr-text-center">
                  Trạng thái
                </th>
                <th width="12%" className="vr-text-right">
                  Thao tác
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredItems.length === 0 ? (
                <tr>
                  <td
                    colSpan="6"
                    className="vr-text-center vr-text-muted"
                    style={{ padding: "20px 0" }}
                  >
                    Không tìm thấy món ăn nào.
                  </td>
                </tr>
              ) : (
                filteredItems.map((item) => (
                  <tr key={item.menuItemId}>
                    <td className="vr-text-center">
                      <div className="vr-img-thumbnail">
                        {item.imageUrl ? (
                          <img src={item.imageUrl} alt={item.itemName} />
                        ) : (
                          <ImageIcon size={14} className="vr-text-muted" />
                        )}
                      </div>
                    </td>
                    <td className="vr-font-bold">{item.itemName}</td>
                    <td>
                      <span className="vr-badge vr-bg-gray">
                        {item.categoryName || "Chưa có danh mục"}
                      </span>
                    </td>
                    <td className="vr-text-right vr-text-primary vr-font-bold">
                      {formatMoney(item.price)}
                    </td>
                    <td className="vr-text-center">
                      <span
                        className={`vr-badge ${item.isAvailable ? "vr-badge-success" : "vr-badge-danger"}`}
                      >
                        {item.isAvailable ? "Đang bán" : "Hết hàng"}
                      </span>
                    </td>
                    <td className="vr-text-right">
                      <div className="vr-action-group">
                        <button
                          onClick={() => openModal("edit", item)}
                          className="vr-action-btn edit"
                        >
                          <Pencil size={10} />
                        </button>
                        <button
                          onClick={() => handleDelete(item.menuItemId)}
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
          <div className="vr-modal-content" style={{ width: "60%", maxWidth: "60vw" }}>
            <div className="vr-modal-header">
              <h3 className="vr-modal-title">
                {modalConfig.type === "add"
                  ? "Thêm Món Mới"
                  : "Cập nhật Món Ăn"}
              </h3>
              <button
                onClick={() =>
                  setModalConfig({ ...modalConfig, isOpen: false })
                }
                className="vr-modal-close"
              >
                <X size={14} />
              </button>
            </div>

            <form onSubmit={handleSave} className="vr-modal-body">
              <div className="vr-form-group">
                <label>
                  Tên món ăn <span className="vr-text-danger">*</span>
                </label>
                <input
                  type="text"
                  value={formData.itemName}
                  onChange={(e) =>
                    setFormData({ ...formData, itemName: e.target.value })
                  }
                  className="vr-input"
                  placeholder="VD: Phở Bò"
                  required
                />
              </div>

              <div className="vr-form-row">
                <div className="vr-form-group" style={{ flex: 1 }}>
                  <label>Danh mục</label>
                  <select
                    value={formData.categoryId}
                    onChange={(e) =>
                      setFormData({ ...formData, categoryId: e.target.value })
                    }
                    className="vr-input"
                    required
                  >
                    {categories.length === 0 && (
                      <option value="">Đang tải...</option>
                    )}
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="vr-form-group" style={{ flex: 1 }}>
                  <label>
                    Giá bán (VNĐ) <span className="vr-text-danger">*</span>
                  </label>
                  <input
                    type="number"
                    value={formData.price}
                    onChange={(e) =>
                      setFormData({ ...formData, price: e.target.value })
                    }
                    className="vr-input"
                    placeholder="VD: 50000"
                    required
                  />
                </div>
              </div>

              <div className="vr-form-group">
                <label>Link Hình Ảnh (URL)</label>
                <input
                  type="text"
                  value={formData.imageUrl}
                  onChange={(e) =>
                    setFormData({ ...formData, imageUrl: e.target.value })
                  }
                  className="vr-input"
                  placeholder="https://example.com/image.jpg"
                />
              </div>

              <div className="vr-form-group">
                <label>Trạng thái</label>
                <div className="vr-radio-group">
                  <label className="vr-radio-label">
                    <input
                      type="radio"
                      name="status"
                      checked={formData.isAvailable === true}
                      onChange={() =>
                        setFormData({ ...formData, isAvailable: true })
                      }
                    />{" "}
                    Đang bán
                  </label>
                  <label className="vr-radio-label">
                    <input
                      type="radio"
                      name="status"
                      checked={formData.isAvailable === false}
                      onChange={() =>
                        setFormData({ ...formData, isAvailable: false })
                      }
                    />{" "}
                    Hết hàng
                  </label>
                </div>
              </div>

              {/* CÔNG THỨC NGUYÊN LIỆU MÓN ĂN */}
              <div className="vr-form-group" style={{ borderTop: "1px dashed #cbd5e1", paddingTop: "12px", marginTop: "4px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" }}>
                  <label style={{ margin: 0, fontSize: "0.55rem", fontWeight: "700" }}>
                    Công thức & Định lượng nguyên liệu
                  </label>
                  <button
                    type="button"
                    onClick={handleAddIngredientRow}
                    className="vr-btn-primary"
                    style={{ padding: "4px 8px", fontSize: "0.5rem", background: "#10b981" }}
                  >
                    + Thêm dòng
                  </button>
                </div>

                <div className="menu-ingredients-list" style={{ display: "flex", flexDirection: "column", gap: "6px", maxHeight: "150px", overflowY: "auto", paddingRight: "4px" }}>
                  {(!formData.ingredients || formData.ingredients.length === 0) ? (
                    <span style={{ fontSize: "0.55rem", color: "#94a3b8", fontStyle: "italic" }}>
                      Chưa cấu hình nguyên liệu nào.
                    </span>
                  ) : (
                    formData.ingredients.map((row, idx) => {
                      const selectedIng = allIngredients.find(i => i.IngredientID === parseInt(row.ingredientId));
                      const unitLabel = selectedIng ? selectedIng.Unit : "kg";
                      return (
                        <div key={idx} style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                          <select
                            value={row.ingredientId}
                            onChange={(e) => handleIngredientRowChange(idx, "ingredientId", e.target.value)}
                            className="vr-input"
                            style={{ flex: 2, padding: "4px 6px" }}
                            required
                          >
                            {allIngredients.map(ing => (
                              <option key={ing.IngredientID} value={ing.IngredientID}>
                                {ing.Name}
                              </option>
                            ))}
                          </select>
                          
                          <div style={{ display: "flex", alignItems: "center", gap: "4px", flex: 1.2 }}>
                            <input
                              type="number"
                              step="any"
                              value={row.quantity}
                              onChange={(e) => handleIngredientRowChange(idx, "quantity", e.target.value)}
                              className="vr-input"
                              style={{ padding: "4px 6px", textAlign: "right" }}
                              placeholder="Số lượng"
                              required
                            />
                            {/* Hiển thị đơn vị động bên cạnh ô nhập */}
                            <span style={{ fontSize: "0.55rem", color: "#64748b", fontWeight: "bold", width: "24px" }}>
                              {unitLabel}
                            </span>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleRemoveIngredientRow(idx)}
                            style={{ padding: "4px", background: "transparent", border: "none", color: "#ef4444", cursor: "pointer" }}
                          >
                            <X size={12} />
                          </button>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              <div className="vr-modal-footer">
                <button
                  type="button"
                  onClick={() =>
                    setModalConfig({ ...modalConfig, isOpen: false })
                  }
                  className="vr-btn-cancel"
                >
                  Hủy bỏ
                </button>
                <button type="submit" className="vr-btn-submit">
                  {modalConfig.type === "add" ? "Thêm mới" : "Lưu thay đổi"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
