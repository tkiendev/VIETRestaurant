import React, { useState, useMemo, useEffect } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { API_URL } from "../../config/api";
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
import "./AdminMenu.css";

export default function MenuPage() {
  const { authFetch } = useAuth();
  // =========================================================================
  // 1. STATE QUẢN LÝ DỮ LIỆU
  // =========================================================================
  const [menuItems, setMenuItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");

  const MENU_API_URL = `${API_URL}/menu-items`;
  const CATEGORY_API_URL = `${API_URL}/categories`;

  const [modalConfig, setModalConfig] = useState({
    isOpen: false,
    type: "add",
  });

  const [formData, setFormData] = useState({
    menuItemId: null,
    itemName: "",
    categoryId: "",
    price: "",
    imageUrl: "",
    isAvailable: true,
  });
  const [availableIngredients, setAvailableIngredients] = useState([]);
  const [ingredientsRows, setIngredientsRows] = useState([]);

  // =========================================================================
  // 2. TỰ ĐỘNG LẤY DANH MỤC TỪ DỮ LIỆU MENU
  // =========================================================================
  const categoryOptions = useMemo(() => {
    const uniqueList = [];
    const seenIds = new Set();

    menuItems.forEach((item) => {
      if (!seenIds.has(item.categoryId)) {
        seenIds.add(item.categoryId);
        uniqueList.push({
          id: item.categoryId,
          name: item.categoryName || `Danh mục ${item.categoryId}`,
        });
      }
    });

    return uniqueList.sort((a, b) => a.id - b.id);
  }, [menuItems]);

  // =========================================================================
  // 3. GỌI API LẤY DỮ LIỆU (HIỂN THỊ)
  // =========================================================================
  useEffect(() => {
    fetchMenuItems();
    fetchCategories();
    fetchIngredients();
  }, []);

  const fetchIngredients = async () => {
    try {
      const res = await authFetch(`${API_URL}/ingredients`);
      const data = await res.json();
      setAvailableIngredients(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Can't load ingredients", err);
    }
  };

  const fetchMenuItems = async () => {
    try {
      const response = await authFetch(MENU_API_URL);
      const data = await response.json();
      setMenuItems(data);
    } catch (error) {
      console.error("Lỗi khi tải dữ liệu từ API món ăn:", error);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await authFetch(CATEGORY_API_URL);
      const data = await response.json();
      setCategories(data);
      if (!formData.categoryId && data.length > 0) {
        setFormData((prev) => ({ ...prev, categoryId: data[0].categoryId }));
      }
    } catch (error) {
      console.error("Lỗi khi tải danh mục:", error);
    }
  };

  // Lọc dữ liệu theo tên món và danh mục
  const filteredItems = useMemo(() => {
    return menuItems.filter((item) => {
      const matchSearch = item.itemName
        ? item.itemName.toLowerCase().includes(searchTerm.toLowerCase())
        : false;
      const matchCat =
        categoryFilter === "all" ||
        item.categoryId.toString() === categoryFilter;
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
      });
      setIngredientsRows([]);
    } else {
      setFormData({
        menuItemId: null,
        itemName: "",
        // Lấy ID của danh mục đầu tiên có trong mảng categories, nếu mảng trống thì để trống
        categoryId: categories.length > 0 ? categories[0].categoryId : "",
        price: "",
        imageUrl: "",
        isAvailable: true,
      });
      setIngredientsRows([]);
    }
    setModalConfig({ isOpen: true, type });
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
      ingredients: ingredientsRows,
    };

    try {
      if (modalConfig.type === "add") {
        await authFetch(MENU_API_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      } else {
        await authFetch(`${MENU_API_URL}/${formData.menuItemId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      }

      fetchMenuItems();
      setModalConfig({ isOpen: false, type: "add" });
      setIngredientsRows([]);
    } catch (error) {
      console.error("Lỗi khi lưu dữ liệu:", error);
      alert("Có lỗi xảy ra khi lưu món ăn!");
    }
  };

  const addIngredientRow = () => {
    setIngredientsRows([
      ...ingredientsRows,
      { ingredientId: null, name: "", quantity: "", unit: "", unitCost: "" },
    ]);
  };

  const updateIngredientRow = (index, key, value) => {
    const newRows = [...ingredientsRows];
    newRows[index][key] = value;
    setIngredientsRows(newRows);
  };

  const removeIngredientRow = (index) => {
    const newRows = [...ingredientsRows];
    newRows.splice(index, 1);
    setIngredientsRows(newRows);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Bạn có chắc chắn muốn xóa món ăn này không?")) {
      try {
        await authFetch(`${MENU_API_URL}/${id}`, {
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
                <option key={cat.categoryId} value={cat.categoryId}>
                  {cat.categoryName}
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
          <div className="vr-modal-content">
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
                      <option key={cat.categoryId} value={cat.categoryId}>
                        {cat.categoryName}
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

              <div className="vr-form-group">
                <label>Nguyên liệu (Công thức)</label>
                <div>
                  {ingredientsRows.map((row, idx) => (
                    <div
                      key={idx}
                      style={{ display: "flex", gap: 8, marginBottom: 6 }}
                    >
                      <select
                        value={row.ingredientId || ""}
                        onChange={(e) =>
                          updateIngredientRow(
                            idx,
                            "ingredientId",
                            e.target.value ? parseInt(e.target.value) : null,
                          )
                        }
                        className="vr-input"
                        style={{ flex: 2 }}
                      >
                        <option value="">-- Chọn nguyên liệu --</option>
                        {availableIngredients.map((ing) => (
                          <option
                            key={ing.IngredientID}
                            value={ing.IngredientID}
                          >
                            {ing.Name}
                          </option>
                        ))}
                      </select>
                      <input
                        placeholder="Tên (nếu mới)"
                        value={row.name}
                        onChange={(e) =>
                          updateIngredientRow(idx, "name", e.target.value)
                        }
                        className="vr-input"
                        style={{ flex: 2 }}
                      />
                      <input
                        placeholder="Số lượng"
                        value={row.quantity}
                        onChange={(e) =>
                          updateIngredientRow(idx, "quantity", e.target.value)
                        }
                        className="vr-input"
                        style={{ width: 120 }}
                      />
                      <input
                        placeholder="Đơn vị"
                        value={row.unit}
                        onChange={(e) =>
                          updateIngredientRow(idx, "unit", e.target.value)
                        }
                        className="vr-input"
                        style={{ width: 100 }}
                      />
                      <input
                        placeholder="Giá vốn"
                        value={row.unitCost}
                        onChange={(e) =>
                          updateIngredientRow(idx, "unitCost", e.target.value)
                        }
                        className="vr-input"
                        style={{ width: 120 }}
                      />
                      <button
                        type="button"
                        onClick={() => removeIngredientRow(idx)}
                        className="vr-btn-cancel"
                      >
                        X
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={addIngredientRow}
                    className="vr-btn-secondary"
                  >
                    Thêm nguyên liệu
                  </button>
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
