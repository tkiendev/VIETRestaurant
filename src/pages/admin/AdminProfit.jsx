import React, { useState, useEffect } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { API_URL } from "../../config/api";
import { formatMoney } from "../../utils/helpers";
import "./AdminDashboard.css";

export default function AdminProfit() {
  const { authFetch } = useAuth();
  const [menuProfits, setMenuProfits] = useState([]);
  const [salesSummary, setSalesSummary] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const [mpRes, ssRes] = await Promise.all([
          authFetch(`${API_URL}/profit/menu-items`),
          authFetch(`${API_URL}/profit/sales-summary`),
        ]);
        const mp = await mpRes.json();
        const ss = await ssRes.json();
        setMenuProfits(Array.isArray(mp) ? mp : []);
        setSalesSummary(Array.isArray(ss) ? ss : []);
      } catch (err) {
        console.error("Lỗi tải dữ liệu lợi nhuận:", err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [authFetch]);

  const totalProfit = salesSummary.reduce(
    (s, x) => s + (parseFloat(x.totalProfit || 0) || 0),
    0,
  );

  return (
    <div className="ap-container">
      <div className="ap-header">
        <div className="ap-header-left">
          <div>
            <h2 className="ap-title">Quản lý Lợi nhuận</h2>
            <p className="ap-subtitle">
              Tổng lợi nhuận: {formatMoney(totalProfit)}
            </p>
          </div>
        </div>
      </div>

      <div className="ap-section">
        <h3>Chi phí & Lợi nhuận theo món</h3>
        <div className="ap-table-wrap">
          <table className="ap-table">
            <thead>
              <tr>
                <th>Món</th>
                <th>Giá vốn</th>
                <th>Giá bán</th>
                <th>Lợi nhuận</th>
                <th>Tỷ lệ %</th>
              </tr>
            </thead>
            <tbody>
              {menuProfits.map((m) => (
                <tr key={m.menuItemId}>
                  <td>{m.itemName}</td>
                  <td>{formatMoney(parseFloat(m.costPrice || 0))}</td>
                  <td>{formatMoney(parseFloat(m.salePrice || 0))}</td>
                  <td>{formatMoney(parseFloat(m.profit || 0))}</td>
                  <td>{m.profitMarginPercent ?? "-"}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="ap-section">
        <h3>Lợi nhuận theo món bán chạy</h3>
        <div className="ap-table-wrap">
          <table className="ap-table">
            <thead>
              <tr>
                <th>Món</th>
                <th>Số lượng bán</th>
                <th>Tổng lợi nhuận</th>
              </tr>
            </thead>
            <tbody>
              {salesSummary.map((s) => (
                <tr key={s.menuItemId}>
                  <td>{s.itemName}</td>
                  <td>{s.soldQty}</td>
                  <td>{formatMoney(parseFloat(s.totalProfit || 0))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
