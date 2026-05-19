import React, { useEffect, useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { API_URL } from "../../config/api";

export default function AdminPurchases() {
  const { authFetch } = useAuth();
  const [suppliers, setSuppliers] = useState([]);
  const [ingredients, setIngredients] = useState([]);
  const [items, setItems] = useState([]);
  const [supplierName, setSupplierName] = useState("");
  const [supplierContact, setSupplierContact] = useState("");

  useEffect(() => {
    loadIngredients();
    loadSuppliers();
  }, []);

  const loadIngredients = async () => {
    try {
      const res = await authFetch(`${API_URL}/ingredients`);
      const data = await res.json();
      setIngredients(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
    }
  };

  const loadSuppliers = async () => {
    try {
      const res = await authFetch(`${API_URL}/purchases/suppliers`);
      const data = await res.json();
      setSuppliers(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Không thể tải nhà cung cấp", err);
    }
  };

  const addRow = () =>
    setItems([
      ...items,
      { ingredientId: null, name: "", quantity: "", unitCost: "" },
    ]);
  const updateRow = (i, k, v) => {
    const copy = [...items];
    copy[i][k] = v;
    setItems(copy);
  };
  const removeRow = (i) => {
    const copy = [...items];
    copy.splice(i, 1);
    setItems(copy);
  };

  const submit = async () => {
    const payload = { supplierName, contact: supplierContact, items };
    try {
      const res = await authFetch(`${API_URL}/purchases`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed");
      alert("Nhập hàng thành công");
      setItems([]);
      setSupplierName("");
      setSupplierContact("");
      loadIngredients();
      loadSuppliers();
    } catch (err) {
      console.error(err);
      alert("Lỗi khi nhập hàng");
    }
  };

  return (
    <div className="ap-container">
      <div className="ap-header">
        <h2>Nhập nguyên liệu</h2>
      </div>
      <div className="ap-section">
        <div>
          <label>Tên nhà cung cấp</label>
          <input
            value={supplierName}
            onChange={(e) => setSupplierName(e.target.value)}
            className="vr-input"
          />
          <label>Thông tin liên hệ</label>
          <input
            value={supplierContact}
            onChange={(e) => setSupplierContact(e.target.value)}
            className="vr-input"
          />
        </div>

        <div style={{ marginTop: 12 }}>
          <h4>Danh sách nhập</h4>
          {items.map((r, i) => (
            <div key={i} style={{ display: "flex", gap: 8, marginBottom: 6 }}>
              <input
                placeholder="Tên nguyên liệu"
                value={r.name}
                onChange={(e) =>
                  updateRow(i, "name", e.target.value)
                }
                className="vr-input"
                style={{ flex: 2 }}
              />
              <input
                placeholder="Số lượng"
                value={r.quantity}
                onChange={(e) => updateRow(i, "quantity", e.target.value)}
                className="vr-input"
                style={{ width: 120 }}
              />
              <input
                placeholder="Giá nhập"
                value={r.unitCost}
                onChange={(e) => updateRow(i, "unitCost", e.target.value)}
                className="vr-input"
                style={{ width: 140 }}
              />
              <button
                type="button"
                onClick={() => removeRow(i)}
                className="vr-btn-cancel"
              >
                X
              </button>
            </div>
          ))}
          <div style={{ marginTop: 6 }}>
            <button type="button" onClick={addRow} className="vr-btn-secondary">
              Thêm dòng
            </button>
            <button
              type="button"
              onClick={submit}
              className="vr-btn-primary"
              style={{ marginLeft: 8 }}
            >
              Gửi nhập kho
            </button>
          </div>
        </div>
        <div style={{ marginTop: 24 }}>
          <h4>Danh sách nhà cung cấp</h4>
          {suppliers.length === 0 ? (
            <p>Không có nhà cung cấp nào.</p>
          ) : (
            <div className="supplier-table" style={{ overflowX: "auto" }}>
              <table className="vr-table">
                <thead>
                  <tr>
                    <th>Mã NCC</th>
                    <th>Tên nhà cung cấp</th>
                    <th>Thông tin liên hệ</th>
                  </tr>
                </thead>
                <tbody>
                  {suppliers.map((supplier) => (
                    <tr key={supplier.SupplierID || supplier.supplierId || supplier.id}>
                      <td>{supplier.SupplierID || supplier.supplierId || "-"}</td>
                      <td>{supplier.SupplierName || supplier.supplierName || "-"}</td>
                      <td>{supplier.ContactInfo || supplier.contact || supplier.contactInfo || "-"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
