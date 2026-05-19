import React, { useState, useEffect } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { API_URL } from "../../config/api";
import {
  Receipt,
  Search,
  User,
  X,
  ChevronRight,
  Wallet,
  CreditCard,
  Eye,
  Calendar,
  Clock,
  Filter,
  RotateCcw,
} from "lucide-react";
import { formatMoney } from "../../utils/helpers";
import "./AdminPayments.css";

export default function AdminPayments() {
  const { authFetch } = useAuth();
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [methodFilter, setMethodFilter] = useState("all");
  const [selectedBill, setSelectedBill] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  // Bộ lọc ngày & giờ
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [timeFrom, setTimeFrom] = useState("");
  const [timeTo, setTimeTo] = useState("");

  useEffect(() => {
    fetchBills();
  }, []);

  const fetchBills = async () => {
    try {
      setLoading(true);
      const res = await authFetch(`${API_URL}/bills/history`);
      const data = await res.json();
      // Sắp xếp mới nhất lên đầu
      setBills(
        Array.isArray(data)
          ? data.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0))
          : [],
      );
    } catch (err) {
      console.error("Lỗi tải danh sách bill:", err);
    } finally {
      setLoading(false);
    }
  };

  const openDetail = async (bill) => {
    const billId = bill.billId || parseInt((bill.id || "").replace("INV-", ""));
    if (!billId) return;
    setDetailLoading(true);
    setSelectedBill({ ...bill, _loading: true });
    try {
      const res = await authFetch(`${API_URL}/bills/detail/${billId}`);
      const data = await res.json();
      setSelectedBill(data);
    } catch (err) {
      console.error("Lỗi lấy chi tiết bill:", err);
    } finally {
      setDetailLoading(false);
    }
  };

  const resetFilters = () => {
    setSearch("");
    setMethodFilter("all");
    setDateFrom("");
    setDateTo("");
    setTimeFrom("");
    setTimeTo("");
  };

  const hasActiveFilter =
    search ||
    methodFilter !== "all" ||
    dateFrom ||
    dateTo ||
    timeFrom ||
    timeTo;

  const filtered = bills.filter((b) => {
    // Lọc phương thức
    if (methodFilter !== "all" && b.method !== methodFilter) return false;

    // Lọc từ khóa
    const q = search.toLowerCase();
    if (q) {
      const matchSearch =
        (b.id || "").toLowerCase().includes(q) ||
        (b.tableName || "").toLowerCase().includes(q) ||
        (b.customer?.fullName || "").toLowerCase().includes(q) ||
        (b.customer?.phone || "").toLowerCase().includes(q);
      if (!matchSearch) return false;
    }

    // Parse timestamp thành Date
    const billDate = b.timestamp ? new Date(b.timestamp) : null;

    // Lọc ngày bắt đầu
    if (dateFrom && billDate) {
      const from = new Date(dateFrom + "T00:00:00");
      if (billDate < from) return false;
    }

    // Lọc ngày kết thúc
    if (dateTo && billDate) {
      const to = new Date(dateTo + "T23:59:59");
      if (billDate > to) return false;
    }

    // Lọc giờ bắt đầu (HH:MM)
    if (timeFrom && billDate) {
      const [fh, fm] = timeFrom.split(":").map(Number);
      const billMinutes = billDate.getHours() * 60 + billDate.getMinutes();
      if (billMinutes < fh * 60 + fm) return false;
    }

    // Lọc giờ kết thúc
    if (timeTo && billDate) {
      const [th, tm] = timeTo.split(":").map(Number);
      const billMinutes = billDate.getHours() * 60 + billDate.getMinutes();
      if (billMinutes > th * 60 + tm) return false;
    }

    return true;
  });

  const totalRevenue = filtered.reduce((s, b) => s + (b.total || 0), 0);
  const cashCount = filtered.filter((b) => b.method === "cash").length;
  const transferCount = filtered.filter((b) => b.method === "transfer").length;

  return (
    <div className="ap-container">
      {/* HEADER */}
      <div className="ap-header">
        <div className="ap-header-left">
          <span className="ap-header-icon">
            <Receipt size={16} />
          </span>
          <div>
            <h2 className="ap-title">Quản lý Thanh toán</h2>
            <p className="ap-subtitle">{bills.length} hoá đơn đã thanh toán</p>
          </div>
        </div>
        <div className="ap-stats-row">
          <div className="ap-stat-chip indigo">
            <span>Tổng thu</span>
            <strong>{formatMoney(totalRevenue)}</strong>
          </div>
          <div className="ap-stat-chip green">
            <Wallet size={11} />
            <span>Tiền mặt: {cashCount}</span>
          </div>
          <div className="ap-stat-chip blue">
            <CreditCard size={11} />
            <span>CK: {transferCount}</span>
          </div>
        </div>
      </div>

      {/* FILTERS */}
      <div className="ap-filters">
        {/* Hàng 1: Tìm kiếm + phương thức */}
        <div className="ap-filters-row">
          <div className="ap-search-wrap">
            <Search size={13} className="ap-search-icon" />
            <input
              type="text"
              placeholder="Tìm mã HĐ, bàn, tên/SĐT khách..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="ap-search-input"
            />
            {search && (
              <button className="ap-clear-btn" onClick={() => setSearch("")}>
                <X size={12} />
              </button>
            )}
          </div>
          <div className="ap-method-tabs">
            {[
              { key: "all", label: "Tất cả" },
              { key: "cash", label: "Tiền mặt" },
              { key: "transfer", label: "Chuyển khoản" },
            ].map((t) => (
              <button
                key={t.key}
                onClick={() => setMethodFilter(t.key)}
                className={`ap-method-tab ${methodFilter === t.key ? "active" : ""}`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Hàng 2: Lọc ngày & giờ */}
        <div className="ap-filters-row ap-date-row">
          <div className="ap-filter-group">
            <Calendar size={12} className="ap-filter-icon" />
            <span className="ap-filter-label">Từ ngày</span>
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="ap-date-input"
            />
          </div>
          <span className="ap-filter-sep">—</span>
          <div className="ap-filter-group">
            <span className="ap-filter-label">Đến ngày</span>
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="ap-date-input"
            />
          </div>

          <div className="ap-filter-divider" />

          <div className="ap-filter-group">
            <Clock size={12} className="ap-filter-icon" />
            <span className="ap-filter-label">Từ giờ</span>
            <input
              type="time"
              value={timeFrom}
              onChange={(e) => setTimeFrom(e.target.value)}
              className="ap-time-input"
            />
          </div>
          <span className="ap-filter-sep">—</span>
          <div className="ap-filter-group">
            <span className="ap-filter-label">Đến giờ</span>
            <input
              type="time"
              value={timeTo}
              onChange={(e) => setTimeTo(e.target.value)}
              className="ap-time-input"
            />
          </div>

          {hasActiveFilter && (
            <button
              className="ap-reset-btn"
              onClick={resetFilters}
              title="Xóa tất cả bộ lọc"
            >
              <RotateCcw size={12} />
              <span>Xóa lọc</span>
            </button>
          )}

          <div className="ap-filter-result">
            <Filter size={11} />
            <span>
              {filtered.length}/{bills.length} hoá đơn
            </span>
          </div>
        </div>
      </div>

      {/* TABLE */}
      <div className="ap-table-wrap">
        {loading ? (
          <div className="ap-loading">
            <div className="ap-spinner" />
            <span>Đang tải...</span>
          </div>
        ) : filtered.length === 0 ? (
          <div className="ap-empty">
            <Receipt size={36} />
            <p>Không có hoá đơn nào</p>
          </div>
        ) : (
          <table className="ap-table">
            <thead>
              <tr>
                <th>Mã HĐ</th>
                <th>Bàn</th>
                <th>Khách hàng</th>
                <th>Thời gian</th>
                <th>Thanh toán</th>
                <th className="ap-text-right">Tổng tiền</th>
                <th className="ap-text-center">Chi tiết</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((bill, idx) => (
                <tr key={idx} className="ap-row">
                  <td className="ap-id">{bill.id}</td>
                  <td className="ap-bold">{bill.tableName}</td>
                  <td>
                    {bill.customer ? (
                      <div className="ap-customer">
                        <span className="ap-customer-avatar">
                          <User size={10} />
                        </span>
                        <div>
                          <div className="ap-customer-name">
                            {bill.customer.fullName}
                          </div>
                          <div className="ap-customer-phone">
                            {bill.customer.phone}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <span className="ap-guest">Khách vãng lai</span>
                    )}
                  </td>
                  <td className="ap-muted">
                    <div className="ap-time">
                      <Calendar size={10} />
                      {bill.time || "—"}
                    </div>
                  </td>
                  <td>
                    <span
                      className={`ap-badge ${bill.method === "cash" ? "cash" : "transfer"}`}
                    >
                      {bill.method === "cash" ? "Tiền mặt" : "Chuyển khoản"}
                    </span>
                  </td>
                  <td className="ap-text-right ap-amount">
                    {formatMoney(bill.total)}
                  </td>
                  <td className="ap-text-center">
                    <button
                      className="ap-detail-btn"
                      onClick={() => openDetail(bill)}
                    >
                      <Eye size={12} /> Xem
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* DETAIL MODAL */}
      {selectedBill && (
        <div className="ap-modal-overlay" onClick={() => setSelectedBill(null)}>
          <div className="ap-modal" onClick={(e) => e.stopPropagation()}>
            <div className="ap-modal-header">
              <div className="ap-modal-title">
                <Receipt size={16} />
                <span>Chi tiết Hoá đơn #{selectedBill.billId}</span>
              </div>
              <button
                className="ap-modal-close"
                onClick={() => setSelectedBill(null)}
              >
                <X size={14} />
              </button>
            </div>

            {selectedBill._loading || detailLoading ? (
              <div className="ap-loading" style={{ padding: "40px" }}>
                <div className="ap-spinner" />
                <span>Đang tải chi tiết...</span>
              </div>
            ) : (
              <div className="ap-modal-body">
                {/* Info row */}
                <div className="ap-info-grid">
                  <div className="ap-info-item">
                    <span className="ap-info-label">Bàn</span>
                    <span className="ap-info-value">
                      {selectedBill.tableName}
                    </span>
                  </div>
                  <div className="ap-info-item">
                    <span className="ap-info-label">Vào lúc</span>
                    <span className="ap-info-value">
                      {selectedBill.timeIn || "—"}
                    </span>
                  </div>
                  <div className="ap-info-item">
                    <span className="ap-info-label">Thanh toán lúc</span>
                    <span className="ap-info-value">
                      {selectedBill.timeOut || "—"}
                    </span>
                  </div>
                  <div className="ap-info-item">
                    <span className="ap-info-label">Hình thức</span>
                    <span
                      className={`ap-badge ${selectedBill.paymentMethod === "Tiền mặt" ? "cash" : "transfer"}`}
                    >
                      {selectedBill.paymentMethod || "—"}
                    </span>
                  </div>
                </div>

                {/* Customer */}
                {selectedBill.customer && (
                  <div className="ap-customer-card">
                    <div className="ap-customer-card-title">
                      <User size={13} /> Thông tin Khách hàng
                    </div>
                    <div className="ap-customer-detail-grid">
                      <div>
                        <span className="ap-info-label">Họ tên</span>
                        <span className="ap-info-value">
                          {selectedBill.customer.fullName}
                        </span>
                      </div>
                      <div>
                        <span className="ap-info-label">SĐT</span>
                        <span className="ap-info-value">
                          {selectedBill.customer.phone || "—"}
                        </span>
                      </div>
                      <div>
                        <span className="ap-info-label">Email</span>
                        <span className="ap-info-value">
                          {selectedBill.customer.email || "—"}
                        </span>
                      </div>
                      <div>
                        <span className="ap-info-label">Địa chỉ</span>
                        <span className="ap-info-value">
                          {selectedBill.customer.address || "—"}
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Items */}
                <div className="ap-items-section">
                  <div className="ap-items-title">
                    🍽️ Danh sách món ({selectedBill.items?.length || 0} món)
                  </div>
                  <table className="ap-items-table">
                    <thead>
                      <tr>
                        <th>Tên món</th>
                        <th>Danh mục</th>
                        <th className="ap-text-center">SL</th>
                        <th className="ap-text-right">Đơn giá</th>
                        <th className="ap-text-right">Thành tiền</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(selectedBill.items || []).map((item, i) => (
                        <tr key={i}>
                          <td className="ap-bold">{item.itemName}</td>
                          <td className="ap-muted">
                            {item.categoryName || "—"}
                          </td>
                          <td className="ap-text-center">
                            <span className="ap-qty-badge">
                              {item.quantity}
                            </span>
                          </td>
                          <td className="ap-text-right ap-muted">
                            {formatMoney(item.unitPrice)}
                          </td>
                          <td className="ap-text-right ap-amount">
                            {formatMoney(item.lineTotal)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Total */}
                <div className="ap-modal-total">
                  <span>Tổng thanh toán</span>
                  <span className="ap-modal-total-value">
                    {formatMoney(selectedBill.amountPaid)}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
