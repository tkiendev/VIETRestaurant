import React, { useState, useEffect, useMemo } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { API_URL } from "../../config/api";
import {
  Plus,
  Search,
  Calendar,
  Truck,
  X,
  Eye,
  Trash2,
  Package,
  PlusCircle,
} from "lucide-react";
import { formatMoney } from "../../utils/helpers";
import "./AdminPurchases.css";

export default function AdminPurchases() {
  const { authFetch } = useAuth();

  // Tab: 'purchases' hoặc 'suppliers'
  const [activeTab, setActiveTab] = useState("purchases");

  // State dữ liệu
  const [purchases, setPurchases] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [ingredients, setIngredients] = useState([]);

  // Search & Filter
  const [purchaseSearch, setPurchaseSearch] = useState("");
  const [supplierSearch, setSupplierSearch] = useState("");

  const [loading, setLoading] = useState(false);

  // Modal configs
  const [modalConfig, setModalConfig] = useState({
    isOpen: false,
    type: "", // 'create' hoặc 'detail'
    data: null, // Dùng để xem chi tiết phiếu nhập
  });

  // State Form tạo phiếu nhập mới
  const [formData, setFormData] = useState({
    supplierId: "",
    newSupplierName: "",
    newSupplierContact: "",
    remark: "",
    items: [
      {
        ingredientId: "",
        newIngredientName: "",
        newIngredientUnit: "kg",
        quantity: "",
        unitCost: "",
      },
    ],
  });

  // =========================================================================
  // GỌI API LẤY DỮ LIỆU
  // =========================================================================
  const fetchPurchases = async () => {
    try {
      const res = await authFetch(`${API_URL}/purchases`);
      if (res.ok) {
        const data = await res.json();
        setPurchases(data);
      }
    } catch (e) {
      console.error("Lỗi lấy danh sách phiếu nhập:", e);
    }
  };

  const fetchSuppliers = async () => {
    try {
      const res = await authFetch(`${API_URL}/purchases/suppliers`);
      if (res.ok) {
        const data = await res.json();
        setSuppliers(data);
      }
    } catch (e) {
      console.error("Lỗi lấy danh sách nhà cung cấp:", e);
    }
  };

  const fetchIngredients = async () => {
    try {
      const res = await authFetch(`${API_URL}/ingredients`);
      if (res.ok) {
        const data = await res.json();
        setIngredients(data);
      }
    } catch (e) {
      console.error("Lỗi lấy danh sách nguyên liệu:", e);
    }
  };

  useEffect(() => {
    setLoading(true);
    Promise.all([fetchPurchases(), fetchSuppliers(), fetchIngredients()]).finally(() =>
      setLoading(false)
    );
  }, []);

  // Lọc dữ liệu hiển thị
  const filteredPurchases = useMemo(() => {
    if (!Array.isArray(purchases)) return [];
    return purchases.filter((po) => {
      const matchSearch =
        String(po.PurchaseOrderID).includes(purchaseSearch) ||
        (po.SupplierName || "").toLowerCase().includes(purchaseSearch.toLowerCase()) ||
        (po.Remark || "").toLowerCase().includes(purchaseSearch.toLowerCase());
      return matchSearch;
    });
  }, [purchases, purchaseSearch]);

  const filteredSuppliers = useMemo(() => {
    if (!Array.isArray(suppliers)) return [];
    return suppliers.filter((sup) => {
      const matchSearch =
        (sup.SupplierName || "").toLowerCase().includes(supplierSearch.toLowerCase()) ||
        (sup.ContactInfo || "").toLowerCase().includes(supplierSearch.toLowerCase());
      return matchSearch;
    });
  }, [suppliers, supplierSearch]);

  // =========================================================================
  // XỬ LÝ CLICK XEM CHI TIẾT
  // =========================================================================
  const handleViewDetail = async (poId) => {
    try {
      const res = await authFetch(`${API_URL}/purchases/${poId}`);
      if (res.ok) {
        const data = await res.json();
        setModalConfig({
          isOpen: true,
          type: "detail",
          data: data,
        });
      } else {
        alert("Không tìm thấy chi tiết phiếu nhập!");
      }
    } catch (e) {
      console.error(e);
      alert("Lỗi tải chi tiết phiếu nhập!");
    }
  };

  // =========================================================================
  // XỬ LÝ FORM PHIẾU NHẬP
  // =========================================================================
  const openCreateModal = () => {
    setFormData({
      supplierId: suppliers.length > 0 ? suppliers[0].SupplierID.toString() : "new",
      newSupplierName: "",
      newSupplierContact: "",
      remark: "",
      items: [
        {
          ingredientId: ingredients.length > 0 ? ingredients[0].IngredientID.toString() : "new",
          newIngredientName: "",
          newIngredientUnit: "kg",
          quantity: "",
          unitCost: "",
        },
      ],
    });
    setModalConfig({ isOpen: true, type: "create", data: null });
  };

  const handleAddRow = () => {
    setFormData((prev) => ({
      ...prev,
      items: [
        ...prev.items,
        {
          ingredientId: ingredients.length > 0 ? ingredients[0].IngredientID.toString() : "new",
          newIngredientName: "",
          newIngredientUnit: "kg",
          quantity: "",
          unitCost: "",
        },
      ],
    }));
  };

  const handleRemoveRow = (index) => {
    if (formData.items.length === 1) return;
    setFormData((prev) => {
      const nextItems = [...prev.items];
      nextItems.splice(index, 1);
      return { ...prev, items: nextItems };
    });
  };

  const handleRowChange = (index, field, value) => {
    setFormData((prev) => {
      const nextItems = [...prev.items];
      nextItems[index][field] = value;
      return { ...prev, items: nextItems };
    });
  };

  const calculateTotal = () => {
    return formData.items.reduce((sum, item) => {
      const qty = parseFloat(item.quantity) || 0;
      const price = parseFloat(item.unitCost) || 0;
      return sum + qty * price;
    }, 0);
  };

  const handleSavePurchase = async (e) => {
    e.preventDefault();

    // Validate
    if (formData.supplierId === "new" && !formData.newSupplierName.trim()) {
      alert("Vui lòng nhập tên nhà cung cấp mới!");
      return;
    }

    for (let i = 0; i < formData.items.length; i++) {
      const it = formData.items[i];
      if (it.ingredientId === "new" && !it.newIngredientName.trim()) {
        alert(`Dòng ${i + 1}: Vui lòng điền tên nguyên liệu mới!`);
        return;
      }
      if (!it.quantity || parseFloat(it.quantity) <= 0) {
        alert(`Dòng ${i + 1}: Số lượng phải lớn hơn 0!`);
        return;
      }
      if (!it.unitCost || parseFloat(it.unitCost) < 0) {
        alert(`Dòng ${i + 1}: Giá nhập không được âm!`);
        return;
      }
    }

    // Prepare payload
    const payload = {
      supplierId: formData.supplierId === "new" ? null : parseInt(formData.supplierId),
      supplierName: formData.supplierId === "new" ? formData.newSupplierName : null,
      contact: formData.supplierId === "new" ? formData.newSupplierContact : null,
      remark: formData.remark.trim() || null,
      items: formData.items.map((it) => ({
        ingredientId: it.ingredientId === "new" ? null : parseInt(it.ingredientId),
        name: it.ingredientId === "new" ? it.newIngredientName : null,
        unit: it.ingredientId === "new" ? it.newIngredientUnit : null,
        quantity: parseFloat(it.quantity),
        unitCost: parseFloat(it.unitCost),
      })),
    };

    try {
      const res = await authFetch(`${API_URL}/purchases`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        alert("Nhập kho nguyên liệu thành công!");
        setModalConfig({ isOpen: false, type: "", data: null });
        fetchPurchases();
        fetchSuppliers();
        fetchIngredients();
      } else {
        const err = await res.json();
        alert("Thất bại: " + (err.message || "Lỗi không xác định"));
      }
    } catch (e) {
      console.error(e);
      alert("Lỗi khi kết nối đến máy chủ!");
    }
  };

  // Helper để lấy đơn vị của nguyên liệu đã có sẵn
  const getIngredientUnit = (idStr) => {
    const id = parseInt(idStr);
    const ing = ingredients.find((i) => i.IngredientID === id);
    return ing ? ing.Unit : "";
  };

  return (
    <div className="vr-admin-container">
      {/* PANEL TIÊU ĐỀ & CHỌN TAB */}
      <div className="vr-panel">
        <div className="vr-panel-header" style={{ marginBottom: 12 }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <div className="vr-stat-icon vr-bg-indigo-light">
              <Truck size={14} color="#4f46e5" />
            </div>
            <h2 className="vr-page-title">Nhập hàng & Nhà cung cấp</h2>
          </div>
          <div className="vr-tab-headers">
            <button
              className={`vr-tab-btn ${activeTab === "purchases" ? "active" : ""}`}
              onClick={() => setActiveTab("purchases")}
            >
              Lịch sử Nhập hàng
            </button>
            <button
              className={`vr-tab-btn ${activeTab === "suppliers" ? "active" : ""}`}
              onClick={() => setActiveTab("suppliers")}
            >
              Nhà cung cấp
            </button>
          </div>
        </div>

        {/* CÔNG CỤ TÌM KIẾM THEO TAB */}
        {activeTab === "purchases" ? (
          <div className="vr-toolbar">
            <div className="vr-search-box">
              <Search size={12} className="vr-text-muted" />
              <input
                type="text"
                placeholder="Tìm phiếu nhập theo mã, NCC, ghi chú..."
                value={purchaseSearch}
                onChange={(e) => setPurchaseSearch(e.target.value)}
                className="vr-input-search"
              />
            </div>
            <button onClick={openCreateModal} className="vr-btn-primary">
              <Plus size={12} /> Tạo phiếu nhập mới
            </button>
          </div>
        ) : (
          <div className="vr-toolbar">
            <div className="vr-search-box">
              <Search size={12} className="vr-text-muted" />
              <input
                type="text"
                placeholder="Tìm nhà cung cấp theo tên, liên hệ..."
                value={supplierSearch}
                onChange={(e) => setSupplierSearch(e.target.value)}
                className="vr-input-search"
              />
            </div>
          </div>
        )}
      </div>

      {/* BẢNG DỮ LIỆU CHÍNH */}
      <div className="vr-panel" style={{ flex: 1 }}>
        <div className="vr-panel-body vr-scrollbar">
          {loading ? (
            <p className="vr-text-center vr-text-muted py-4">Đang tải dữ liệu...</p>
          ) : activeTab === "purchases" ? (
            <table className="vr-table">
              <thead>
                <tr>
                  <th width="10%" className="vr-text-center">Mã phiếu</th>
                  <th width="25%">Nhà cung cấp</th>
                  <th width="20%">Thời gian nhập</th>
                  <th width="15%" className="vr-text-right">Tổng tiền</th>
                  <th width="20%">Ghi chú</th>
                  <th width="10%" className="vr-text-center">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {filteredPurchases.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="vr-text-center vr-text-muted py-4">
                      Chưa có phiếu nhập hàng nào.
                    </td>
                  </tr>
                ) : (
                  filteredPurchases.map((po) => (
                    <tr key={po.PurchaseOrderID}>
                      <td className="vr-text-center vr-text-muted vr-font-bold">
                        #PO-{po.PurchaseOrderID}
                      </td>
                      <td className="vr-font-bold">{po.SupplierName || "Không xác định"}</td>
                      <td>
                        <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                          <Calendar size={10} className="vr-text-muted" />
                          <span>
                            {new Date(po.PurchaseDate).toLocaleString("vi-VN", {
                              hour: "2-digit",
                              minute: "2-digit",
                              day: "2-digit",
                              month: "2-digit",
                              year: "numeric",
                            })}
                          </span>
                        </div>
                      </td>
                      <td className="vr-text-right vr-text-primary vr-font-bold">
                        {formatMoney(po.TotalAmount)}
                      </td>
                      <td className="vr-text-muted" style={{ fontSize: "0.6rem" }}>
                        {po.Remark || "—"}
                      </td>
                      <td className="vr-text-center">
                        <button
                          onClick={() => handleViewDetail(po.PurchaseOrderID)}
                          className="vr-action-btn edit"
                          title="Xem chi tiết"
                        >
                          <Eye size={10} />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          ) : (
            <table className="vr-table">
              <thead>
                <tr>
                  <th width="15%" className="vr-text-center">Mã NCC</th>
                  <th width="45%">Tên nhà cung cấp</th>
                  <th width="40%">Thông tin liên hệ</th>
                </tr>
              </thead>
              <tbody>
                {filteredSuppliers.length === 0 ? (
                  <tr>
                    <td colSpan="3" className="vr-text-center vr-text-muted py-4">
                      Chưa có nhà cung cấp nào.
                    </td>
                  </tr>
                ) : (
                  filteredSuppliers.map((sup) => (
                    <tr key={sup.SupplierID}>
                      <td className="vr-text-center vr-text-muted vr-font-bold">
                        #SUP-{sup.SupplierID}
                      </td>
                      <td className="vr-font-bold">{sup.SupplierName}</td>
                      <td>{sup.ContactInfo || "—"}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* MODALS */}
      {modalConfig.isOpen && (
        <div className="vr-modal-overlay">
          {/* 1. MODAL XEM CHI TIẾT PHIẾU NHẬP */}
          {modalConfig.type === "detail" && modalConfig.data && (
            <div className="vr-modal-content" style={{ maxWidth: "600px" }}>
              <div className="vr-modal-header">
                <h3 className="vr-modal-title">
                  Chi Tiết Phiếu Nhập Kho #PO-{modalConfig.data.order.PurchaseOrderID}
                </h3>
                <button
                  onClick={() => setModalConfig({ isOpen: false, type: "", data: null })}
                  className="vr-modal-close"
                >
                  <X size={14} />
                </button>
              </div>
              <div className="vr-modal-body">
                {/* Thông tin chung */}
                <div className="purchase-info-summary">
                  <div className="info-item">
                    <span className="label">Nhà cung cấp:</span>
                    <strong className="value">{modalConfig.data.order.SupplierName}</strong>
                  </div>
                  <div className="info-item">
                    <span className="label">Liên hệ:</span>
                    <span className="value">{modalConfig.data.order.ContactInfo || "—"}</span>
                  </div>
                  <div className="info-item">
                    <span className="label">Ngày nhập kho:</span>
                    <span className="value">
                      {new Date(modalConfig.data.order.PurchaseDate).toLocaleString("vi-VN")}
                    </span>
                  </div>
                  <div className="info-item">
                    <span className="label">Tổng tiền:</span>
                    <strong className="value vr-text-primary">
                      {formatMoney(modalConfig.data.order.TotalAmount)}
                    </strong>
                  </div>
                  {modalConfig.data.order.Remark && (
                    <div className="info-item full-width">
                      <span className="label">Ghi chú:</span>
                      <span className="value note">{modalConfig.data.order.Remark}</span>
                    </div>
                  )}
                </div>

                <h4 style={{ fontSize: "0.75rem", margin: "12px 0 6px 0", color: "#64748b" }}>
                  Danh sách nguyên liệu nhập
                </h4>

                <div className="purchase-items-list vr-scrollbar" style={{ maxHeight: "250px" }}>
                  <table className="vr-table mini">
                    <thead>
                      <tr>
                        <th>Tên nguyên liệu</th>
                        <th className="vr-text-center">Số lượng</th>
                        <th className="vr-text-center">Đơn vị</th>
                        <th className="vr-text-right">Đơn giá</th>
                        <th className="vr-text-right">Thành tiền</th>
                      </tr>
                    </thead>
                    <tbody>
                      {modalConfig.data.details.map((detail) => (
                        <tr key={detail.PODetailID}>
                          <td className="vr-font-bold">{detail.ingredientName || "Nguyên liệu đã xóa"}</td>
                          <td className="vr-text-center vr-font-bold">
                            {parseFloat(detail.Quantity)}
                          </td>
                          <td className="vr-text-center vr-text-muted">{detail.Unit}</td>
                          <td className="vr-text-right">{formatMoney(detail.UnitCost)}</td>
                          <td className="vr-text-right vr-text-primary vr-font-bold">
                            {formatMoney(detail.Quantity * detail.UnitCost)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* 2. MODAL TẠO PHIẾU NHẬP HÀNG MỚI */}
          {modalConfig.type === "create" && (
            <div className="vr-modal-content" style={{ width: "60%", maxWidth: "60vw" }}>
              <div className="vr-modal-header">
                <h3 className="vr-modal-title">Lập Phiếu Nhập Kho Nguyên Liệu</h3>
                <button
                  onClick={() => setModalConfig({ isOpen: false, type: "", data: null })}
                  className="vr-modal-close"
                >
                  <X size={14} />
                </button>
              </div>
              <form onSubmit={handleSavePurchase} className="vr-modal-body form-purchase-create">
                {/* Chọn Nhà cung cấp */}
                <div className="form-row-group">
                  <div className="vr-form-group flex-1">
                    <label>Nhà cung cấp <span className="vr-text-danger">*</span></label>
                    <select
                      value={formData.supplierId}
                      onChange={(e) =>
                        setFormData({ ...formData, supplierId: e.target.value })
                      }
                      className="vr-input"
                      required
                    >
                      {suppliers.map((s) => (
                        <option key={s.SupplierID} value={s.SupplierID}>
                          {s.SupplierName}
                        </option>
                      ))}
                      <option value="new">+ Thêm nhà cung cấp mới...</option>
                    </select>
                  </div>

                  {formData.supplierId === "new" && (
                    <>
                      <div className="vr-form-group flex-1">
                        <label>Tên nhà cung cấp mới <span className="vr-text-danger">*</span></label>
                        <input
                          type="text"
                          value={formData.newSupplierName}
                          onChange={(e) =>
                            setFormData({ ...formData, newSupplierName: e.target.value })
                          }
                          className="vr-input"
                          placeholder="VD: Cửa hàng rau sạch Hải Âu"
                          required
                        />
                      </div>
                      <div className="vr-form-group flex-1">
                        <label>Thông tin liên hệ</label>
                        <input
                          type="text"
                          value={formData.newSupplierContact}
                          onChange={(e) =>
                            setFormData({ ...formData, newSupplierContact: e.target.value })
                          }
                          className="vr-input"
                          placeholder="SĐT hoặc địa chỉ..."
                        />
                      </div>
                    </>
                  )}
                </div>

                <div className="vr-form-group">
                  <label>Ghi chú phiếu nhập</label>
                  <textarea
                    value={formData.remark}
                    onChange={(e) => setFormData({ ...formData, remark: e.target.value })}
                    className="vr-input"
                    placeholder="VD: Nhập rau củ và thịt bò tươi buổi sáng..."
                    rows={1.5}
                  />
                </div>

                {/* BẢNG THÊM NGUYÊN LIỆU CHI TIẾT */}
                <div className="items-table-container">
                  <div className="items-table-header">
                    <h4>Chi tiết nguyên liệu nhập kho</h4>
                    <button type="button" onClick={handleAddRow} className="btn-add-row">
                      <PlusCircle size={10} /> Thêm dòng
                    </button>
                  </div>

                  <div className="items-table-body vr-scrollbar">
                    {formData.items.map((row, index) => (
                      <div key={index} className="item-row">
                        {/* 1. Chọn nguyên liệu */}
                        <div className="col-select-ing">
                          <label className="row-mobile-label">Nguyên liệu</label>
                          <select
                            value={row.ingredientId}
                            onChange={(e) =>
                              handleRowChange(index, "ingredientId", e.target.value)
                            }
                            className="vr-input"
                            required
                          >
                            {ingredients.map((ing) => (
                              <option key={ing.IngredientID} value={ing.IngredientID}>
                                {ing.Name} ({ing.Unit})
                              </option>
                            ))}
                            <option value="new">+ Tạo nguyên liệu mới...</option>
                          </select>
                        </div>

                        {/* 2. Trường hợp là nguyên liệu mới */}
                        {row.ingredientId === "new" && (
                          <>
                            <div className="col-new-ing-name">
                              <label className="row-mobile-label">Tên NL mới</label>
                              <input
                                type="text"
                                value={row.newIngredientName}
                                onChange={(e) =>
                                  handleRowChange(index, "newIngredientName", e.target.value)
                                }
                                className="vr-input"
                                placeholder="Tên NL..."
                                required
                              />
                            </div>
                            <div className="col-new-ing-unit">
                              <label className="row-mobile-label">Đơn vị</label>
                              <input
                                type="text"
                                value={row.newIngredientUnit}
                                onChange={(e) =>
                                  handleRowChange(index, "newIngredientUnit", e.target.value)
                                }
                                className="vr-input"
                                placeholder="kg, quả..."
                                required
                              />
                            </div>
                          </>
                        )}

                        {/* 3. Số lượng */}
                        <div className="col-qty">
                          <label className="row-mobile-label">Số lượng</label>
                          <div className="qty-input-group">
                            <input
                              type="number"
                              step="any"
                              value={row.quantity}
                              onChange={(e) =>
                                handleRowChange(index, "quantity", e.target.value)
                              }
                              className="vr-input"
                              placeholder="0"
                              required
                            />
                            {row.ingredientId !== "new" && (
                              <span className="unit-label">
                                {getIngredientUnit(row.ingredientId)}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* 4. Đơn giá */}
                        <div className="col-cost">
                          <label className="row-mobile-label">Giá nhập</label>
                          <input
                            type="number"
                            value={row.unitCost}
                            onChange={(e) => handleRowChange(index, "unitCost", e.target.value)}
                            className="vr-input"
                            placeholder="Đơn giá..."
                            required
                          />
                        </div>

                        {/* 5. Thành tiền */}
                        <div className="col-total">
                          <label className="row-mobile-label">Thành tiền</label>
                          <span className="total-text vr-text-primary vr-font-bold">
                            {formatMoney((parseFloat(row.quantity) || 0) * (parseFloat(row.unitCost) || 0))}
                          </span>
                        </div>

                        {/* 6. Xóa dòng */}
                        <div className="col-action">
                          {formData.items.length > 1 && (
                            <button
                              type="button"
                              onClick={() => handleRemoveRow(index)}
                              className="btn-remove-row"
                              title="Xóa dòng"
                            >
                              <Trash2 size={12} />
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Footer Modal */}
                <div className="purchase-modal-footer">
                  <div className="total-summary-card">
                    <span>Tổng tiền hóa đơn:</span>
                    <strong className="vr-text-primary" style={{ fontSize: "1rem" }}>
                      {formatMoney(calculateTotal())}
                    </strong>
                  </div>
                  <div className="action-buttons">
                    <button
                      type="button"
                      onClick={() => setModalConfig({ isOpen: false, type: "", data: null })}
                      className="vr-btn-cancel"
                    >
                      Hủy bỏ
                    </button>
                    <button type="submit" className="vr-btn-submit">
                      Xác nhận nhập kho
                    </button>
                  </div>
                </div>
              </form>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
