import React, { useState, useEffect, useMemo } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { API_URL } from "../../config/api";
import {
  TrendingUp,
  Coins,
  DollarSign,
  Search,
  ArrowUpDown,
  PieChart as PieIcon,
  Percent,
} from "lucide-react";
import {
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { formatMoney } from "../../utils/helpers";
import "./AdminProfit.css";

export default function AdminProfit() {
  const { authFetch } = useAuth();

  // State dữ liệu
  const [billStats, setBillStats] = useState({ daily: [] });
  const [salesSummary, setSalesSummary] = useState([]);
  const [menuProfitMargins, setMenuProfitMargins] = useState([]);

  // Filter & Search
  const [activeSubTab, setActiveSubTab] = useState("sales"); // 'sales' hoặc 'margins'
  const [salesSearch, setSalesSearch] = useState("");
  const [marginSearch, setMarginSearch] = useState("");
  const [loading, setLoading] = useState(false);

  // =========================================================================
  // GỌI API LẤY DỮ LIỆU
  // =========================================================================
  const fetchProfitData = async () => {
    try {
      setLoading(true);
      const [statsRes, salesRes, marginsRes] = await Promise.all([
        authFetch(`${API_URL}/bills/stats`),
        authFetch(`${API_URL}/profit/sales-summary`),
        authFetch(`${API_URL}/profit/menu-items`),
      ]);

      if (statsRes.ok) {
        const statsData = await statsRes.json();
        setBillStats(statsData);
      }
      if (salesRes.ok) {
        const salesData = await salesRes.json();
        setSalesSummary(salesData);
      }
      if (marginsRes.ok) {
        const marginsData = await marginsRes.json();
        setMenuProfitMargins(marginsData);
      }
    } catch (e) {
      console.error("Lỗi lấy dữ liệu lợi nhuận:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfitData();
  }, []);

  // =========================================================================
  // TÍNH TOÁN CÁC CHỈ SỐ TỔNG QUAN (7 ngày qua)
  // =========================================================================
  const summaryMetrics = useMemo(() => {
    const dailyData = billStats?.daily || [];
    let totalRevenue = 0;
    let totalProfit = 0;

    dailyData.forEach((day) => {
      totalRevenue += day.revenue || 0;
      totalProfit += day.profit || 0;
    });

    const averageMargin = totalRevenue > 0 ? (totalProfit / totalRevenue) * 100 : 0;

    return {
      totalRevenue,
      totalProfit,
      averageMargin,
    };
  }, [billStats]);

  // Lọc danh sách Doanh số món ăn
  const filteredSalesSummary = useMemo(() => {
    if (!Array.isArray(salesSummary)) return [];
    return salesSummary.filter((item) =>
      (item.itemName || "").toLowerCase().includes(salesSearch.toLowerCase())
    );
  }, [salesSummary, salesSearch]);

  // Lọc danh sách Biên lợi nhuận
  const filteredMargins = useMemo(() => {
    if (!Array.isArray(menuProfitMargins)) return [];
    return menuProfitMargins.filter((item) =>
      (item.itemName || "").toLowerCase().includes(marginSearch.toLowerCase())
    );
  }, [menuProfitMargins, marginSearch]);

  // Format label cho tooltip recharts
  const renderTooltipContent = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="profit-chart-tooltip">
          <p className="tooltip-label">{`Ngày: ${label}`}</p>
          {payload.map((item, idx) => (
            <p key={idx} className="tooltip-value" style={{ color: item.color }}>
              {item.name}: <strong>{formatMoney(item.value)}</strong>
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="vr-admin-container">
      {/* 1. TIÊU ĐỀ TRANG */}
      <div className="vr-panel">
        <div className="vr-panel-header" style={{ marginBottom: 4 }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <div className="vr-stat-icon vr-bg-indigo-light">
              <Coins size={14} color="#4f46e5" />
            </div>
            <h2 className="vr-page-title">Quản lý & Phân tích Lợi nhuận</h2>
          </div>
          <button onClick={fetchProfitData} className="vr-btn-primary" style={{ background: "#059669" }}>
            Làm mới dữ liệu
          </button>
        </div>
      </div>

      {/* 2. CARD CHỈ SỐ TỔNG HỢP (7 ngày qua) */}
      <div className="profit-metrics-row">
        <div className="profit-metric-card">
          <div className="metric-icon bg-blue">
            <DollarSign size={16} />
          </div>
          <div className="metric-details">
            <span className="metric-label">Doanh thu (7 ngày)</span>
            <strong className="metric-value">{formatMoney(summaryMetrics.totalRevenue)}</strong>
          </div>
        </div>

        <div className="profit-metric-card">
          <div className="metric-icon bg-green">
            <TrendingUp size={16} />
          </div>
          <div className="metric-details">
            <span className="metric-label">Lợi nhuận thực tế (7 ngày)</span>
            <strong className="metric-value text-green">{formatMoney(summaryMetrics.totalProfit)}</strong>
          </div>
        </div>

        <div className="profit-metric-card">
          <div className="metric-icon bg-gold">
            <Percent size={16} />
          </div>
          <div className="metric-details">
            <span className="metric-label">Tỉ suất LN trung bình</span>
            <strong className="metric-value text-gold">{summaryMetrics.averageMargin.toFixed(1)}%</strong>
          </div>
        </div>
      </div>

      {/* 3. BIỂU ĐỒ & BẢNG DOANH THU & LỢI NHUẬN THỰC TẾ 7 NGÀY */}
      <div className="vr-panel chart-panel">
        <div className="chart-panel-header">
          <h3 className="chart-title">Phân tích Doanh thu & Lợi nhuận Thực tế (7 Ngày gần nhất)</h3>
          <span className="chart-subtitle">Cột: Doanh thu (từ tổng tiền hóa đơn) | Đường: Lợi nhuận</span>
        </div>
        <div className="chart-container-wrapper">
          {loading ? (
            <div className="chart-loading">Đang phân tích dữ liệu...</div>
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <ComposedChart
                data={billStats?.daily || []}
                margin={{ top: 15, right: 15, bottom: 5, left: 10 }}
              >
                <CartesianGrid stroke="#f1f5f9" strokeDasharray="3 3" />
                <XAxis dataKey="date" stroke="#94a3b8" fontSize={10} tickLine={false} />
                <YAxis
                  stroke="#94a3b8"
                  fontSize={10}
                  tickLine={false}
                  tickFormatter={(v) => (v >= 1000000 ? `${(v / 1000000).toFixed(1)}M` : formatMoney(v))}
                />
                <Tooltip content={renderTooltipContent} />
                <Legend iconSize={8} iconType="circle" wrapperStyle={{ fontSize: 10, paddingTop: 10 }} />
                <Bar name="Doanh thu" dataKey="revenue" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={24} />
                <Line
                  name="Lợi nhuận thực tế"
                  type="monotone"
                  dataKey="profit"
                  stroke="#10b981"
                  strokeWidth={3}
                  dot={{ r: 4, stroke: "#10b981", strokeWidth: 2, fill: "#fff" }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          )}
        </div>
        
        {/* BẢNG DOANH THU VÀ LỢI NHUẬN CHI TIẾT THEO NGÀY */}
        {!loading && billStats?.daily && billStats.daily.length > 0 && (
          <div className="vr-panel-body vr-scrollbar" style={{ marginTop: '20px', borderTop: '1px solid #f1f5f9', paddingTop: '16px' }}>
            <h4 style={{ marginBottom: '12px', fontSize: '0.9rem', color: '#334155' }}>Bảng Doanh Thu & Lợi Nhuận Chi Tiết (Theo Hóa Đơn)</h4>
            <table className="vr-table">
              <thead>
                <tr>
                  <th width="20%">Ngày</th>
                  <th width="20%" className="vr-text-center">Số lượng HĐ</th>
                  <th width="30%" className="vr-text-right">Doanh thu (Tổng tiền HĐ)</th>
                  <th width="30%" className="vr-text-right">Lợi nhuận</th>
                </tr>
              </thead>
              <tbody>
                {[...billStats.daily].reverse().map((day, idx) => (
                  <tr key={idx}>
                    <td className="vr-font-bold">{day.date}</td>
                    <td className="vr-text-center">{day.completed} đơn</td>
                    <td className="vr-text-right vr-text-primary vr-font-bold">{formatMoney(day.revenue)}</td>
                    <td className="vr-text-right vr-text-success vr-font-bold" style={{ color: '#10b981' }}>{formatMoney(day.profit)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* 4. PHÂN TÍCH THEO MÓN ĂN */}
      <div className="vr-panel" style={{ flex: 1, minHeight: "300px" }}>
        <div className="vr-panel-header tab-panel-header" style={{ marginBottom: 12 }}>
          <div className="tab-menu-profit">
            <button
              className={`tab-menu-item ${activeSubTab === "sales" ? "active" : ""}`}
              onClick={() => setActiveSubTab("sales")}
            >
              Doanh số & Lợi nhuận món ăn
            </button>
            <button
              className={`tab-menu-item ${activeSubTab === "margins" ? "active" : ""}`}
              onClick={() => setActiveSubTab("margins")}
            >
              Định giá & Tỉ suất LN món
            </button>
          </div>

          <div className="vr-search-box" style={{ maxWidth: "240px" }}>
            <Search size={12} className="vr-text-muted" />
            <input
              type="text"
              placeholder="Tìm kiếm món ăn..."
              value={activeSubTab === "sales" ? salesSearch : marginSearch}
              onChange={(e) =>
                activeSubTab === "sales"
                  ? setSalesSearch(e.target.value)
                  : setMarginSearch(e.target.value)
              }
              className="vr-input-search"
            />
          </div>
        </div>

        <div className="vr-panel-body vr-scrollbar">
          {loading ? (
            <p className="vr-text-center vr-text-muted py-4">Đang tải bảng phân tích...</p>
          ) : activeSubTab === "sales" ? (
            <table className="vr-table">
              <thead>
                <tr>
                  <th width="10%" className="vr-text-center">Mã món</th>
                  <th width="35%">Tên món ăn</th>
                  <th width="15%" className="vr-text-center">Số lượng đã bán</th>
                  <th width="20%" className="vr-text-right">Tổng Doanh thu</th>
                  <th width="20%" className="vr-text-right">Tổng lợi nhuận thực tế</th>
                </tr>
              </thead>
              <tbody>
                {filteredSalesSummary.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="vr-text-center vr-text-muted py-4">
                      Chưa có dữ liệu bán hàng.
                    </td>
                  </tr>
                ) : (
                  filteredSalesSummary.map((item) => (
                    <tr key={item.menuItemId}>
                      <td className="vr-text-center vr-text-muted vr-font-bold">
                        #MN-{item.menuItemId}
                      </td>
                      <td className="vr-font-bold">{item.itemName}</td>
                      <td className="vr-text-center vr-font-bold">{item.soldQty}</td>
                      <td className="vr-text-right vr-font-bold">
                        {formatMoney(item.totalRevenue)}
                      </td>
                      <td className="vr-text-right vr-text-success vr-font-bold" style={{ color: '#10b981' }}>
                        {formatMoney(item.totalProfit)}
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
                  <th width="10%" className="vr-text-center">Mã món</th>
                  <th width="30%">Tên món ăn</th>
                  <th width="15%" className="vr-text-right">Giá vốn (Cost)</th>
                  <th width="15%" className="vr-text-right">Giá bán (Price)</th>
                  <th width="15%" className="vr-text-right">Lợi nhuận / món</th>
                  <th width="15%" className="vr-text-center">Tỉ suất LN</th>
                </tr>
              </thead>
              <tbody>
                {filteredMargins.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="vr-text-center vr-text-muted py-4">
                      Chưa có dữ liệu biên lợi nhuận.
                    </td>
                  </tr>
                ) : (
                  filteredMargins.map((item) => (
                    <tr key={item.menuItemId}>
                      <td className="vr-text-center vr-text-muted vr-font-bold">
                        #MN-{item.menuItemId}
                      </td>
                      <td className="vr-font-bold">{item.itemName}</td>
                      <td className="vr-text-right vr-text-muted">{formatMoney(item.costPrice)}</td>
                      <td className="vr-text-right vr-font-bold">{formatMoney(item.salePrice)}</td>
                      <td className="vr-text-right vr-text-primary vr-font-bold">
                        {formatMoney(item.profit)}
                      </td>
                      <td className="vr-text-center">
                        <span
                          className={`margin-percent-badge ${
                            item.profitMarginPercent > 50
                              ? "high"
                              : item.profitMarginPercent > 20
                              ? "medium"
                              : "low"
                          }`}
                        >
                          {parseFloat(item.profitMarginPercent || 0).toFixed(1)}%
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
