import React, { useState, useEffect, useRef } from "react";
import {
  TrendingUp,
  Receipt,
  Wallet,
  CreditCard,
  CalendarDays,
  Flame,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
  ComposedChart,
  Line,
} from "recharts";
import { formatMoney } from "../../utils/helpers";
import { useAuth } from "../../contexts/AuthContext";
import { API_URL } from "../../config/api";
import "./AdminDashboard.css"; // Nhớ import file CSS mới

import { useOutletContext } from "react-router-dom";

export default function AdminDashboard() {
  const [timeFilter, setTimeFilter] = useState("today");
  const [revProfFilter, setRevProfFilter] = useState("week");
  const [billStats, setBillStats] = useState([]);
  const [topItems, setTopItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const { authFetch } = useAuth();
  const { globalState, updateGlobalState } = useOutletContext() || {};
  const invoices = globalState?.invoices || [];
  const tables = globalState?.tables || [];

  const authFetchRef = useRef(authFetch);
  const updateGlobalStateRef = useRef(updateGlobalState);

  useEffect(() => {
    authFetchRef.current = authFetch;
    updateGlobalStateRef.current = updateGlobalState;
  }, [authFetch, updateGlobalState]);

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        setLoading(true);

        const [historyRes, statsRes, salesRes] = await Promise.all([
          authFetchRef.current(`${API_URL}/bills/history`),
          authFetchRef.current(`${API_URL}/bills/stats`),
          authFetchRef.current(`${API_URL}/profit/sales-summary`),
        ]);

        if (!historyRes.ok) {
          throw new Error("Không lấy được hoá đơn: " + historyRes.status);
        }
        if (!statsRes.ok) {
          throw new Error(
            "Không lấy được thống kê hoá đơn: " + statsRes.status,
          );
        }

        const historyData = await historyRes.json();
        const statsData = await statsRes.json();

        const invoicesData = Array.isArray(historyData)
          ? historyData
          : historyData?.history || [];

        if (updateGlobalStateRef.current) {
          updateGlobalStateRef.current({ invoices: invoicesData });
        }

        if (tables.length === 0) {
          try {
            const activeRes = await authFetchRef.current(
              `${API_URL}/system/active-state`,
            );
            const activeData = await activeRes.json();
            if (activeData.success && updateGlobalStateRef.current) {
              updateGlobalStateRef.current({
                tables: activeData.tables || [],
                kitchenQueue: activeData.kitchenQueue || [],
              });
            }
          } catch (activeError) {
            console.warn("Không lấy được active-state:", activeError);
          }
        }

        setBillStats(
          Array.isArray(statsData) ? statsData : statsData?.daily || [],
        );

        if (salesRes.ok) {
          const salesData = await salesRes.json();
          const sorted = salesData
            .sort((a, b) => b.SoldQty - a.SoldQty)
            .slice(0, 5)
            .map((item) => ({
              id: item.menuItemId || item.MenuItemID,
              name: item.itemName || item.ItemName,
              qty: item.soldQty || item.SoldQty,
              revenue: item.totalRevenue || item.TotalRevenue || 0, // Cập nhật: Lấy TotalRevenue
            }));
          setTopItems(sorted);
        }
      } catch (error) {
        console.error("Lỗi tải dữ liệu AdminDashboard:", error);
      } finally {
        setLoading(false);
      }
    };

    loadDashboardData();
  }, []);

  // =========================================================================
  // DỮ LIỆU THẬT & FAKE (Charts)
  // =========================================================================
  const timeFilteredInvoices = invoices; // Có thể lọc theo timeFilter nếu cần

  let stats = {
    totalRevenue: timeFilteredInvoices.reduce((sum, inv) => sum + inv.total, 0),
    completedBills: timeFilteredInvoices.length,
    cash: timeFilteredInvoices
      .filter((inv) => inv.method === "cash")
      .reduce((sum, inv) => sum + inv.total, 0),
    transferAndCard: timeFilteredInvoices
      .filter((inv) => inv.method === "transfer")
      .reduce((sum, inv) => sum + inv.total, 0),
  };

  const servingCount = tables.filter(
    (t) => t.status === "serving" || t.status === "waiting",
  ).length;
  const emptyCount = tables.filter(
    (t) => !t.status || t.status === "empty",
  ).length;

  let tableStats = {
    total: tables.length,
    serving: servingCount,
    waiting: 0,
    empty: emptyCount,
  };

  const revenueProfitData = React.useMemo(() => {
    const realWeekData = billStats.map((item) => ({
      name: item.date,
      revenue: item.revenue || 0,
      profit: item.profit || 0,
    }));

    return {
      week: realWeekData.length > 0 ? realWeekData : [
        { name: "T2", revenue: 4500000, profit: 1350000 },
        { name: "T3", revenue: 5200000, profit: 1600000 },
        { name: "T4", revenue: 4800000, profit: 1400000 },
        { name: "T5", revenue: 6100000, profit: 1900000 },
        { name: "T6", revenue: 8900000, profit: 2800000 },
        { name: "T7", revenue: 12500000, profit: 4200000 },
        { name: "CN", revenue: 11200000, profit: 3600000 },
      ],
      month: realWeekData.length > 0 ? realWeekData : [
        { name: "Tuần 1", revenue: 32000000, profit: 10500000 },
        { name: "Tuần 2", revenue: 35500000, profit: 11200000 },
        { name: "Tuần 3", revenue: 28000000, profit: 8900000 },
        { name: "Tuần 4", revenue: 41000000, profit: 13500000 },
      ],
      quarter: realWeekData.length > 0 ? realWeekData : [
        { name: "Tháng 1", revenue: 120000000, profit: 38000000 },
        { name: "Tháng 2", revenue: 145000000, profit: 46000000 },
        { name: "Tháng 3", revenue: 160000000, profit: 52000000 },
      ],
      year: realWeekData.length > 0 ? realWeekData : [
        { name: "Q1", revenue: 425000000, profit: 136000000 },
        { name: "Q2", revenue: 380000000, profit: 120000000 },
        { name: "Q3", revenue: 410000000, profit: 131000000 },
        { name: "Q4", revenue: 520000000, profit: 175000000 },
      ],
    };
  }, [billStats]);

  const tableVolumeData = [
    { date: "22/04", served: 42, reserved: 15 },
    { date: "23/04", served: 38, reserved: 12 },
    { date: "24/04", served: 45, reserved: 18 },
    { date: "25/04", served: 55, reserved: 25 },
    { date: "26/04", served: 70, reserved: 35 },
    { date: "27/04", served: 85, reserved: 42 },
    { date: "28/04", served: 60, reserved: 28 },
  ];

  const pieData = [
    { name: "Đang phục vụ", value: servingCount },
    { name: "Bàn trống", value: emptyCount },
  ].filter((d) => d.value > 0);
  const PIE_COLORS = ["#4f46e5", "#cbd5e1"];

  const recentTransactions = invoices.slice(0, 5).map((inv) => ({
    id: inv.id,
    table: inv.tableName,
    time: inv.time,
    method: inv.method === "cash" ? "Tiền mặt" : "Chuyển khoản",
    total: inv.total,
    status: "Đã thanh toán",
  }));

  // =========================================================================
  // FORMATTERS
  // =========================================================================
  const YAxisMoney = (number) => {
    if (number >= 1000000) return (number / 1000000).toString() + "Tr";
    if (number >= 1000) return (number / 1000).toString() + "K";
    return number.toString();
  };

  const CustomMoneyTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="vr-recharts-tooltip">
          <p className="vr-tooltip-label">{label}</p>
          {payload.map((entry, index) => (
            <p
              key={index}
              style={{
                color: entry.color,
                fontSize: "0.65rem",
                margin: "2px 0",
                fontWeight: "bold",
              }}
            >
              {entry.name === "revenue"
                ? "Doanh thu: "
                : entry.name === "profit"
                  ? "Lợi nhuận: "
                  : `${entry.name}: `}
              {formatMoney(entry.value)}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  const CustomCountTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="vr-recharts-tooltip">
          <p className="vr-tooltip-label">{label}</p>
          {payload.map((entry, index) => (
            <p
              key={index}
              style={{
                color: entry.color,
                fontSize: "0.65rem",
                margin: "2px 0",
                fontWeight: "bold",
              }}
            >
              {entry.name === "served" ? "Đã phục vụ: " : "Khách đặt: "}{" "}
              {entry.value} bàn
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  if (loading) {
    return (
      <div
        className="vr-admin-container"
        style={{ textAlign: "center", padding: "24px" }}
      >
        <p>Đang tải báo cáo admin...</p>
      </div>
    );
  }

  return (
    <div className="vr-admin-container">
      {/* HEADER */}
      <div className="vr-header-card">
        <div className="vr-filter-group">
          <CalendarDays size={10} className="vr-filter-icon" />
          <select
            value={timeFilter}
            onChange={(e) => setTimeFilter(e.target.value)}
            className="vr-select"
          >
            <option value="today">Hôm nay</option>
            <option value="week">Tuần này</option>
            <option value="month">Tháng 4/2026</option>
          </select>
        </div>
      </div>

      {/* 4 THẺ CHỈ SỐ */}
      <div className="vr-stats-grid">
        <div className="vr-stat-card">
          <div className="vr-stat-deco vr-bg-indigo"></div>
          <div className="vr-stat-content">
            <div className="vr-stat-header">
              <span className="vr-stat-icon vr-bg-indigo-light">
                <TrendingUp size={12} color="#4f46e5" />
              </span>
              <p className="vr-stat-label">Tổng Doanh Thu</p>
            </div>
            <p className="vr-stat-value">{formatMoney(stats.totalRevenue)}</p>
          </div>
        </div>
        <div className="vr-stat-card">
          <div className="vr-stat-deco vr-bg-rose"></div>
          <div className="vr-stat-content">
            <div className="vr-stat-header">
              <span className="vr-stat-icon vr-bg-rose-light">
                <Receipt size={12} color="#e11d48" />
              </span>
              <p className="vr-stat-label">Đơn Hoàn Thành</p>
            </div>
            <p className="vr-stat-value">
              {stats.completedBills} <span className="vr-stat-unit">đơn</span>
            </p>
          </div>
        </div>
        <div className="vr-stat-card">
          <div className="vr-stat-deco vr-bg-emerald"></div>
          <div className="vr-stat-content">
            <div className="vr-stat-header">
              <span className="vr-stat-icon vr-bg-emerald-light">
                <Wallet size={12} color="#059669" />
              </span>
              <p className="vr-stat-label">Thu Tiền Mặt</p>
            </div>
            <p className="vr-stat-value">{formatMoney(stats.cash)}</p>
          </div>
        </div>
        <div className="vr-stat-card">
          <div className="vr-stat-deco vr-bg-sky"></div>
          <div className="vr-stat-content">
            <div className="vr-stat-header">
              <span className="vr-stat-icon vr-bg-sky-light">
                <CreditCard size={12} color="#0284c7" />
              </span>
              <p className="vr-stat-label">Thẻ / Chuyển Khoản</p>
            </div>
            <p className="vr-stat-value">
              {formatMoney(stats.transferAndCard)}
            </p>
          </div>
        </div>
      </div>

      {/* BIỂU ĐỒ TÀI CHÍNH LỚN */}
      <div className="vr-panel">
        <div className="vr-panel-header">
          <h3 className="vr-panel-title">Phân tích Doanh thu & Lợi nhuận</h3>
          <div
            className="vr-filter-group"
            style={{
              backgroundColor: "transparent",
              border: "1px solid #e2e8f0",
            }}
          >
            <select
              value={revProfFilter}
              onChange={(e) => setRevProfFilter(e.target.value)}
              className="vr-select"
            >
              <option value="week">Theo Tuần</option>
              <option value="month">Theo Tháng</option>
              <option value="quarter">Theo Quý</option>
              <option value="year">Theo Năm</option>
            </select>
          </div>
        </div>
        <div className="vr-chart-wrapper" style={{ height: 220 }}>
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart
              data={revenueProfitData[revProfFilter]}
              margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#e2e8f0"
              />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 9, fill: "#64748b" }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tickFormatter={YAxisMoney}
                tick={{ fontSize: 9, fill: "#64748b" }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                content={<CustomMoneyTooltip />}
                cursor={{ fill: "#f8fafc" }}
              />
              <Legend
                wrapperStyle={{ fontSize: "0.6rem", fontWeight: "bold" }}
              />
              <Bar
                name="Doanh thu"
                dataKey="revenue"
                fill="#4f46e5"
                radius={[4, 4, 0, 0]}
                barSize={20}
              />
              <Line
                name="Lợi nhuận"
                type="monotone"
                dataKey="profit"
                stroke="#059669"
                strokeWidth={3}
                dot={{ r: 3, fill: "#059669" }}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* BIỂU ĐỔ SỐ BILL 7 NGÀY */}
      <div className="vr-panel">
        <div className="vr-panel-header">
          <h3 className="vr-panel-title">Số Hoá đơn (7 Ngày gần nhất)</h3>
        </div>
        <div className="vr-chart-wrapper" style={{ height: 200 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={billStats}
              margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#e2e8f0"
              />
              <XAxis
                dataKey="date"
                tick={{ fontSize: 9, fill: "#64748b" }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 9, fill: "#64748b" }}
                axisLine={false}
                tickLine={false}
                allowDecimals={false}
              />
              <Tooltip
                contentStyle={{
                  borderRadius: "8px",
                  fontSize: "0.6rem",
                  fontWeight: "bold",
                  border: "1px solid #e2e8f0",
                }}
                formatter={(val, name) => [
                  val + " hoá đơn",
                  name === "completed" ? "Đã thanh toán" : "Chưa thanh toán",
                ]}
                labelFormatter={(label) => `Ngày ${label}`}
              />
              <Legend
                wrapperStyle={{ fontSize: "0.6rem", fontWeight: "bold" }}
                formatter={(val) =>
                  val === "completed" ? "Đã thanh toán" : "Chưa thanh toán"
                }
              />
              <Bar
                name="completed"
                dataKey="completed"
                fill="#7c3aed"
                radius={[4, 4, 0, 0]}
                barSize={18}
              />
              <Bar
                name="pending"
                dataKey="pending"
                fill="#e2e8f0"
                radius={[4, 4, 0, 0]}
                barSize={18}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* LƯỚI BIỂU ĐỔ BÀN & TRẠNG THÁI */}
      <div className="vr-dash-grid vr-grid-main">
        {/* Lưu lượng Bàn */}
        <div className="vr-panel">
          <div className="vr-panel-header">
            <h3 className="vr-panel-title">Lưu lượng Bàn (7 Ngày qua)</h3>
          </div>
          <div className="vr-chart-wrapper" style={{ height: 180 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={tableVolumeData}
                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#e2e8f0"
                />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 9, fill: "#64748b" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 9, fill: "#64748b" }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  content={<CustomCountTooltip />}
                  cursor={{ fill: "#f8fafc" }}
                />
                <Legend
                  wrapperStyle={{ fontSize: "0.6rem", fontWeight: "bold" }}
                />
                <Bar
                  name="Đã phục vụ"
                  dataKey="served"
                  fill="#0284c7"
                  radius={[2, 2, 0, 0]}
                  barSize={12}
                />
                <Bar
                  name="Khách đặt"
                  dataKey="reserved"
                  fill="#d97706"
                  radius={[2, 2, 0, 0]}
                  barSize={12}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Trạng thái Bàn hiện tại */}
        <div className="vr-panel">
          <div className="vr-panel-header">
            <h3 className="vr-panel-title">Tỉ lệ Trạng thái Bàn</h3>
          </div>
          <div
            className="vr-chart-wrapper"
            style={{
              height: 180,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="45%"
                  innerRadius={40}
                  outerRadius={65}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {pieData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={PIE_COLORS[index % PIE_COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    borderRadius: "8px",
                    fontSize: "0.6rem",
                    fontWeight: "bold",
                    border: "1px solid #e2e8f0",
                  }}
                />
                <Legend
                  verticalAlign="bottom"
                  height={20}
                  wrapperStyle={{ fontSize: "0.55rem", fontWeight: "bold" }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* BẢNG DỮ LIỆU CUỐI */}
      <div className="vr-dash-grid vr-grid-secondary">
        {/* Bảng Giao dịch */}
        <div className="vr-panel">
          <div className="vr-panel-header">
            <h3 className="vr-panel-title">Giao dịch Gần đây</h3>
          </div>
          <div className="vr-panel-body vr-scrollbar">
            <table className="vr-table">
              <thead>
                <tr>
                  <th>Mã HĐ</th>
                  <th>Bàn</th>
                  <th>Thời gian</th>
                  <th>Thanh toán</th>
                  <th className="vr-text-right">Tổng tiền</th>
                </tr>
              </thead>
              <tbody>
                {recentTransactions.map((tx, idx) => (
                  <tr key={idx}>
                    <td className="vr-font-bold vr-text-muted">{tx.id}</td>
                    <td className="vr-font-bold">{tx.table}</td>
                    <td className="vr-text-muted">{tx.time}</td>
                    <td>
                      <span
                        className={`vr-badge ${tx.method.includes("Tiền") ? "vr-badge-success" : "vr-badge-warning"}`}
                      >
                        {tx.method}
                      </span>
                    </td>
                    <td className="vr-text-right vr-text-primary vr-font-bold">
                      {formatMoney(tx.total)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Bảng Top món */}
        <div className="vr-panel">
          <div className="vr-panel-header">
            <h3 className="vr-panel-title">Top Món Bán Chạy</h3>
          </div>
          <div className="vr-panel-body vr-scrollbar">
            <table className="vr-table">
              <thead>
                <tr>
                  <th>Tên món</th>
                  <th className="vr-text-center">Đã bán</th>
                  <th className="vr-text-right">Doanh thu</th>
                </tr>
              </thead>
              <tbody>
                {topItems.map((item, idx) => (
                  <tr key={idx}>
                    <td>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "4px",
                        }}
                      >
                        {idx === 0 && <Flame size={10} color="#e11d48" />}
                        <span className="vr-font-bold">{item.name}</span>
                      </div>
                    </td>
                    <td className="vr-text-center vr-font-bold">{item.qty}</td>
                    <td className="vr-text-right vr-text-primary vr-font-bold">
                      {formatMoney(item.revenue)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
