import React, { useState } from "react";
import {
  TrendingUp,
  Receipt,
  Wallet,
  CreditCard,
  CalendarDays,
  Map,
  Clock,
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
  AreaChart,
  Area,
} from "recharts";
import { formatMoney } from "../../utils/helpers";

export default function AdminDashboard() {
  const [timeFilter, setTimeFilter] = useState("week");

  // =========================================================================
  // 1. FAKE DỮ LIỆU NGAY TRONG FILE
  // =========================================================================

  const stats = {
    totalRevenue: 53200000, // 53.2 triệu
    completedBills: 145,
    cash: 21500000,
    transferAndCard: 31700000,
  };

  const tableStats = { total: 10, serving: 4, waiting: 2, empty: 4 };

  // Fake dữ liệu biểu đồ CỘT (Doanh thu các ngày trong tuần)
  const weeklyData = [
    { name: "T2", revenue: 4500000 },
    { name: "T3", revenue: 5200000 },
    { name: "T4", revenue: 4800000 },
    { name: "T5", revenue: 6100000 },
    { name: "T6", revenue: 8900000 },
    { name: "T7", revenue: 12500000 },
    { name: "CN", revenue: 11200000 },
  ];

  // Fake dữ liệu biểu đồ VÙNG (Doanh thu theo khung giờ hôm nay)
  const hourlyData = [
    { time: "08:00", revenue: 500000 },
    { time: "10:00", revenue: 1200000 },
    { time: "12:00", revenue: 4500000 },
    { time: "14:00", revenue: 2500000 },
    { time: "16:00", revenue: 1800000 },
    { time: "18:00", revenue: 6200000 },
    { time: "20:00", revenue: 8500000 },
    { time: "22:00", revenue: 3100000 },
  ];

  const topItems = [
    { id: 3, name: "Phở Bò Kobe", qty: 45, revenue: 6750000 },
    { id: 5, name: "Lẩu Thái Hải Sản", qty: 28, revenue: 9800000 },
    { id: 1, name: "Súp Cua", qty: 62, revenue: 2790000 },
    { id: 2, name: "Salad Cá Ngừ", qty: 54, revenue: 3510000 },
    { id: 4, name: "Cơm Tấm Sườn Bì", qty: 30, revenue: 1650000 },
  ];

  const recentTransactions = [
    {
      id: "HD0102",
      table: "Bàn 4",
      time: "19:45 28/04",
      method: "Thẻ Tín Dụng",
      total: 500000,
      status: "Đã thanh toán",
    },
    {
      id: "HD0101",
      table: "VIP 2",
      time: "19:30 28/04",
      method: "Tiền mặt",
      total: 80000,
      status: "Đã thanh toán",
    },
    {
      id: "HD0100",
      table: "VIP 1",
      time: "19:15 28/04",
      method: "Chuyển khoản",
      total: 1350000,
      status: "Đã thanh toán",
    },
    {
      id: "HD0099",
      table: "Bàn 7",
      time: "18:50 28/04",
      method: "Tiền mặt",
      total: 450000,
      status: "Đã thanh toán",
    },
    {
      id: "HD0098",
      table: "Bàn 1",
      time: "18:20 28/04",
      method: "Chuyển khoản",
      total: 250000,
      status: "Đã thanh toán",
    },
  ];

  // =========================================================================
  // 2. CÁC HÀM FORMAT CHO BIỂU ĐỒ (Giữ kích thước 65% gọn gàng)
  // =========================================================================

  // Format số tiền trên trục Y (VD: 12,000,000 -> 12Tr, 500,000 -> 500K)
  const YAxisFormatter = (number) => {
    if (number >= 1000000) return (number / 1000000).toString() + "Tr";
    if (number >= 1000) return (number / 1000).toString() + "K";
    return number.toString();
  };

  // Format Tooltip khi di chuột vào biểu đồ
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="recharts-custom-tooltip">
          <p className="tooltip-label">{label}</p>
          <p className="tooltip-value">{formatMoney(payload[0].value)}</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="admin-page-container">
      {/* HEADER & FILTER */}
      <div className="admin-header-card">
        <div className="header-title-group">
          <h2 className="page-title">Báo cáo Hoạt động</h2>
        </div>
        <div className="time-filter-group">
          <CalendarDays size={10} className="filter-icon" />
          <select
            value={timeFilter}
            onChange={(e) => setTimeFilter(e.target.value)}
            className="time-select"
          >
            <option value="today">Hôm nay</option>
            <option value="week">Tuần này</option>
            <option value="month">Tháng 4/2026</option>
          </select>
        </div>
      </div>

      {/* 4 THẺ CHỈ SỐ */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-deco indigo"></div>
          <div className="stat-content">
            <div className="stat-header">
              <span className="stat-icon indigo">
                <TrendingUp size={12} />
              </span>
              <p className="stat-label">Tổng Doanh Thu</p>
            </div>
            <p className="stat-value">{formatMoney(stats.totalRevenue)}</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-deco rose"></div>
          <div className="stat-content">
            <div className="stat-header">
              <span className="stat-icon rose">
                <Receipt size={12} />
              </span>
              <p className="stat-label">Đơn Hoàn Thành</p>
            </div>
            <p className="stat-value">
              {stats.completedBills} <span className="stat-unit">đơn</span>
            </p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-deco emerald"></div>
          <div className="stat-content">
            <div className="stat-header">
              <span className="stat-icon emerald">
                <Wallet size={12} />
              </span>
              <p className="stat-label">Thu Tiền Mặt</p>
            </div>
            <p className="stat-value">{formatMoney(stats.cash)}</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-deco sky"></div>
          <div className="stat-content">
            <div className="stat-header">
              <span className="stat-icon sky">
                <CreditCard size={12} />
              </span>
              <p className="stat-label">Thẻ / Chuyển Khoản</p>
            </div>
            <p className="stat-value">{formatMoney(stats.transferAndCard)}</p>
          </div>
        </div>
      </div>

      {/* KHU VỰC BIỂU ĐỒ BẰNG RECHARTS */}
      <div className="dashboard-grid main">
        {/* Biểu đồ Doanh thu (Vùng - Khuynh hướng trong ngày) */}
        <div className="admin-panel">
          <div className="panel-header">
            <h3 className="panel-title">Lưu lượng Doanh thu (Hôm nay)</h3>
          </div>
          <div className="panel-body chart-wrapper">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={hourlyData}
                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#4f46e5" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#e2e8f0"
                />
                <XAxis
                  dataKey="time"
                  tick={{ fontSize: 8, fill: "#64748b" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tickFormatter={YAxisFormatter}
                  tick={{ fontSize: 8, fill: "#64748b" }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<CustomTooltip />} />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#4f46e5"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorRevenue)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Biểu đồ Cột (Tuần này) */}
        <div className="admin-panel">
          <div className="panel-header">
            <h3 className="panel-title">Doanh thu (Tuần này)</h3>
          </div>
          <div className="panel-body chart-wrapper">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={weeklyData}
                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#e2e8f0"
                />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 8, fill: "#64748b" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tickFormatter={YAxisFormatter}
                  tick={{ fontSize: 8, fill: "#64748b" }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  content={<CustomTooltip />}
                  cursor={{ fill: "transparent" }}
                />
                <Bar
                  dataKey="revenue"
                  fill="#4f46e5"
                  radius={[4, 4, 0, 0]}
                  barSize={16}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* KHU VỰC BẢNG DỮ LIỆU */}
      <div className="dashboard-grid secondary">
        {/* Giao dịch gần đây */}
        <div className="admin-panel">
          <div className="panel-header">
            <h3 className="panel-title">Giao dịch Gần đây</h3>
          </div>
          <div className="panel-body custom-scrollbar">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Mã HĐ</th>
                  <th>Bàn</th>
                  <th>Thời gian</th>
                  <th>Phương thức</th>
                  <th className="text-right">Tổng tiền</th>
                </tr>
              </thead>
              <tbody>
                {recentTransactions.map((tx, idx) => (
                  <tr key={idx}>
                    <td className="font-bold text-muted">{tx.id}</td>
                    <td className="font-bold">{tx.table}</td>
                    <td className="text-muted">{tx.time}</td>
                    <td>
                      <span
                        className={`status-badge ${tx.method.includes("Tiền") ? "success" : "warning"}`}
                      >
                        {tx.method}
                      </span>
                    </td>
                    <td className="text-right text-primary font-bold">
                      {formatMoney(tx.total)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Top Món Bán Chạy */}
        <div className="admin-panel">
          <div className="panel-header">
            <h3 className="panel-title">Top Món Bán Chạy</h3>
          </div>
          <div className="panel-body custom-scrollbar">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Tên món</th>
                  <th className="text-center">Đã bán</th>
                  <th className="text-right">Doanh thu</th>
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
                        <span className="font-bold">{item.name}</span>
                      </div>
                    </td>
                    <td className="text-center font-bold">{item.qty}</td>
                    <td className="text-right text-primary font-bold">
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
