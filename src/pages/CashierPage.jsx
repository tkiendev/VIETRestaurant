import React, { useState, useEffect } from "react";
import { useOutletContext } from "react-router-dom";
import {
  Receipt,
  FileText,
  Wallet,
  CreditCard,
  Filter,
  QrCode,
  DollarSign,
  X,
  CheckCircle,
  User,
  Phone,
  MapPin,
} from "lucide-react";
import { formatMoney, getStatsByRange } from "../utils/helpers";
import { API_URL } from "../config/api";
import { useAuth } from "../contexts/AuthContext";
import "./CashierPage.css";

const API_FLOORS_URL = `${API_URL}/floors`;
const API_AREAS_URL = `${API_URL}/areas`;
const API_TABLES_URL = `${API_URL}/tables`;
const API_CUSTOMERS_URL = `${API_URL}/customers`;

export default function CashierPage() {
  const { globalState, updateGlobalState, showToast } = useOutletContext();
  const { authFetch } = useAuth();
  const menu = globalState?.menu || [];
  const kitchenQueue = globalState?.kitchenQueue || [];
  const invoices = globalState?.invoices || [];

  const [apiFloors, setApiFloors] = useState([]);
  const [apiAreas, setApiAreas] = useState([]);
  const [apiTables, setApiTables] = useState([]);
  const [customers, setCustomers] = useState([]);

  useEffect(() => {
    fetchData();
  }, [globalState?.tables]);

  useEffect(() => {
    fetch(`${API_URL}/bills/history`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          updateGlobalState({ invoices: data });
        }
      })
      .catch((err) => console.error("Lỗi tải lịch sử hóa đơn:", err));
  }, []);

  const fetchData = async () => {
    try {
      const [resFloors, resAreas, resTables, resCustomers] = await Promise.all([
        authFetch(API_FLOORS_URL).then((r) => r.json()),
        authFetch(API_AREAS_URL).then((r) => r.json()),
        authFetch(API_TABLES_URL).then((r) => r.json()),
        authFetch(API_CUSTOMERS_URL).then((r) => r.json()),
      ]);
      setApiFloors(resFloors);
      setApiAreas(resAreas);
      setApiTables(resTables);
      setCustomers(resCustomers);
    } catch (error) {
      console.error("Lỗi khi tải dữ liệu từ API:", error);
    }
  };

  const tables = apiTables.map((apiTable) => {
    const gsTable =
      globalState?.tables?.find((t) => t.id === apiTable.tableId) || {};

    let finalStatus = gsTable.status || "empty";
    if (apiTable.status === "Trống") finalStatus = "empty";
    if (apiTable.status === "Đã đặt trước") finalStatus = "prebooked";
    if (apiTable.status === "Đang phục vụ" && finalStatus === "empty") {
      finalStatus = "serving";
    }

    return {
      ...gsTable,
      id: apiTable.tableId,
      name: apiTable.tableName,
      floor: apiTable.floorName || "Tầng 1",
      area: apiTable.areaName || "Khu vực chung",
      status: finalStatus,
      total: gsTable.total || 0,
      orderedItems: gsTable.orderedItems || [],
      apiData: apiTable,
    };
  });

  const [cashierTab, setCashierTab] = useState("payment");
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [filterPayment, setFilterPayment] = useState("all");
  const [filterPreBooked, setFilterPreBooked] = useState("all");
  const [cashierTimeFilter, setCashierTimeFilter] = useState("day");

  const [customerInfo, setCustomerInfo] = useState({
    fullName: "",
    phone: "",
    address: "",
  });
  const [qrModal, setQrModal] = useState({
    isOpen: false,
    tableId: null,
    tableName: "",
    amount: 0,
  });

  const [activeFloor, setActiveFloor] = useState("Tầng 1");
  const [activeArea, setActiveArea] = useState("Sảnh Chính");
  const [selectedTableId, setSelectedTableId] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const createCustomerIfNeeded = async () => {
    let fullName = customerInfo.fullName?.trim() || "";
    let phone = customerInfo.phone?.trim() || "";
    let address = customerInfo.address?.trim() || "";

    if (!fullName && !phone && !address) {
      fullName = "Khách vãn lai";
      phone = "";
    }

    try {
      const res = await fetch(API_CUSTOMERS_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          phone,
          address,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Lỗi khi lưu khách hàng");
      }
      return (
        data.customer?.userID ||
        data.customer?.userId ||
        data.customer?.id ||
        null
      );
    } catch (error) {
      console.error("Lỗi lưu khách hàng:", error);
      showToast("Lưu khách hàng thất bại: " + error.message, "error");
      return null;
    }
  };

  const processPayment = async (tableId) => {
    if (isProcessing) return;
    const table = tables.find((t) => t.id === tableId);
    if (!table || table.total === 0) return;

    setIsProcessing(true);
    try {
      let currentBillId = table.currentBillId;
      const customerId = await createCustomerIfNeeded();

      if (!currentBillId) {
        const customerQuery = customerId ? `&customerId=${customerId}` : "";
        const billRes = await fetch(
          `${API_URL}/bills/create?tableId=${tableId}${customerQuery}`,
          { method: "POST" },
        );
        const billData = await billRes.json();
        if (!billData.success) throw new Error(billData.message);
        currentBillId = billData.bill.billID;

        const newTables = tables.map((t) =>
          t.id === tableId ? { ...t, currentBillId } : t,
        );
        updateGlobalState({ tables: newTables });
      } else if (customerId) {
        await fetch(
          `${API_URL}/bills/${currentBillId}/customer?customerId=${customerId}`,
          {
            method: "PUT",
          },
        );
      }

      const paymentMethodMapped =
        paymentMethod === "cash" ? "Tiền mặt" : "Chuyển khoản";
      const res = await fetch(
        `${API_URL}/bills/${currentBillId}/payment?paymentMethod=${encodeURIComponent(paymentMethodMapped)}&amountPaid=${table.total}`,
        {
          method: "POST",
        },
      );
      const data = await res.json();
      if (!data.success) throw new Error(data.message);

      // WebSocket 'payment_completed' sẽ tự động clear bàn, clear bếp, thêm lịch sử HĐ.
      setCustomerInfo({ fullName: "", phone: "", address: "" });
      showToast(`Thanh toán thành công ${table.name}.`, "success");
      setSelectedTableId(null);
    } catch (error) {
      console.error("Lỗi xử lý thanh toán:", error);
      showToast("Lỗi xử lý thanh toán: " + error.message, "error");
    } finally {
      setIsProcessing(false);
    }
  };

  const timeFilteredCashier = getStatsByRange(invoices, cashierTimeFilter);
  const filteredInvoices = timeFilteredCashier.list.filter((inv) => {
    const matchPayment =
      filterPayment === "all" || inv.method === filterPayment;
    const matchPreBooked =
      filterPreBooked === "all" ||
      (filterPreBooked === "true" && inv.preBooked) ||
      (filterPreBooked === "false" && !inv.preBooked);
    return matchPayment && matchPreBooked;
  });

  const cashierStats = {
    total: filteredInvoices.reduce((sum, inv) => sum + inv.total, 0),
    cash: filteredInvoices
      .filter((inv) => inv.method === "cash")
      .reduce((sum, inv) => sum + inv.total, 0),
    transfer: filteredInvoices
      .filter((inv) => inv.method === "transfer")
      .reduce((sum, inv) => sum + inv.total, 0),
    count: filteredInvoices.length,
  };

  const floors = apiFloors.map((f) => f.floorName);
  const currentFloor = floors.includes(activeFloor)
    ? activeFloor
    : floors[0] || "Tầng 1";
  const targetApiFloor = apiFloors.find((f) => f.floorName === currentFloor);
  const areas = apiAreas
    .filter((a) => a.floorId === targetApiFloor?.floorId)
    .map((a) => a.areaName);
  const currentArea = areas.includes(activeArea)
    ? activeArea
    : areas[0] || "Khu vực chung";
  const filteredTables = tables.filter(
    (t) => t.floor === currentFloor && t.area === currentArea,
  );

  return (
    <div className="cashier-page">
      <div className="cashier-header">
        <div className="header-title-group">
          <span className="icon-wrapper">
            <Receipt size={16} />
          </span>
          <h2 className="page-title">Thu ngân POS</h2>
        </div>
        <div className="tab-switcher">
          <button
            onClick={() => setCashierTab("payment")}
            className={`tab-btn ${cashierTab === "payment" ? "active" : ""}`}
          >
            Thanh toán
          </button>
          <button
            onClick={() => setCashierTab("history")}
            className={`tab-btn ${cashierTab === "history" ? "active" : ""}`}
          >
            <FileText size={10} /> Lịch sử hóa đơn
          </button>
        </div>
      </div>

      {cashierTab === "payment" ? (
        <div className="payment-layout">
          <div className="tables-section custom-scrollbar">
            <div className="filter-group floors">
              {floors.map((floor) => (
                <button
                  key={floor}
                  onClick={() => setActiveFloor(floor)}
                  className={`floor-btn ${currentFloor === floor ? "active" : ""}`}
                >
                  {floor}
                </button>
              ))}
            </div>
            <div className="filter-group areas">
              {areas.map((area) => (
                <button
                  key={area}
                  onClick={() => setActiveArea(area)}
                  className={`area-btn ${currentArea === area ? "active" : ""}`}
                >
                  {area}
                </button>
              ))}
            </div>
            <div className="table-grid">
              {filteredTables.map((table) => (
                <div
                  key={table.id}
                  onClick={() =>
                    table.status !== "empty" && setSelectedTableId(table.id)
                  }
                  className={`table-card ${table.status} ${selectedTableId === table.id ? "selected" : ""}`}
                >
                  <span className="table-name">{table.name}</span>
                  <span className="table-status">
                    {table.status === "empty"
                      ? "Bàn trống"
                      : table.status === "waiting"
                        ? "Chờ món"
                        : "Phục vụ"}
                  </span>
                  {table.total > 0 && (
                    <span className="table-total">
                      {formatMoney(table.total)}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="invoice-section">
            {selectedTableId ? (
              <div className="invoice-panel">
                <div className="invoice-header">
                  <button
                    onClick={() => setSelectedTableId(null)}
                    className="close-btn"
                  >
                    <X size={13} />
                  </button>
                  <p className="invoice-subtitle">Hóa đơn thanh toán</p>
                  <h3 className="invoice-title">
                    {tables.find((t) => t.id === selectedTableId)?.name}
                  </h3>
                </div>

                <div className="invoice-body custom-scrollbar">
                  <table className="invoice-table">
                    <thead>
                      <tr>
                        <th>Món</th>
                        <th className="text-center">SL</th>
                        <th className="text-right">T.Tiền</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(
                        tables.find((t) => t.id === selectedTableId)
                          ?.orderedItems || []
                      ).map((item, idx) => (
                        <tr key={idx}>
                          <td className="item-name">{item.itemName}</td>
                          <td className="text-center">{item.qty}</td>
                          <td className="text-right item-price">
                            {formatMoney(
                              item.qty *
                                (menu.find((m) => m.id === item.itemId || m.menuItemId === item.itemId)
                                  ?.price || item.price || 0),
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="invoice-footer">
                  <div className="customer-info-form">
                    <p className="form-section-label">Thông tin khách hàng</p>
                    <div className="form-row">
                      <div className="input-with-icon">
                        <User size={10} />
                        <input
                          type="text"
                          placeholder="Tên khách hàng"
                          list="customer-names-list"
                          value={customerInfo.fullName}
                          onChange={(e) => {
                            const val = e.target.value;
                            const found = customers.find(c => c.fullName === val);
                            if (found) {
                                setCustomerInfo({ fullName: found.fullName, phone: found.phone || "", address: found.address || "" });
                            } else {
                                setCustomerInfo({ ...customerInfo, fullName: val });
                            }
                          }}
                        />
                        <datalist id="customer-names-list">
                          {customers.map(c => <option key={c.userID || c.id} value={c.fullName}>{c.phone}</option>)}
                        </datalist>
                      </div>
                      <div className="input-with-icon">
                        <Phone size={10} />
                        <input
                          type="text"
                          placeholder="Số điện thoại"
                          list="customer-phones-list"
                          value={customerInfo.phone}
                          onChange={(e) => {
                            const val = e.target.value;
                            const found = customers.find(c => c.phone === val);
                            if (found) {
                                setCustomerInfo({ fullName: found.fullName || "", phone: found.phone, address: found.address || "" });
                            } else {
                                setCustomerInfo({ ...customerInfo, phone: val });
                            }
                          }}
                        />
                        <datalist id="customer-phones-list">
                          {customers.map(c => <option key={c.userID || c.id} value={c.phone}>{c.fullName}</option>)}
                        </datalist>
                      </div>
                    </div>
                    <div className="input-with-icon full-width">
                      <MapPin size={10} />
                      <input
                        type="text"
                        placeholder="Địa chỉ giao hàng/tạm trú"
                        value={customerInfo.address}
                        onChange={(e) =>
                          setCustomerInfo({
                            ...customerInfo,
                            address: e.target.value,
                          })
                        }
                      />
                    </div>
                  </div>

                  <div className="payment-methods">
                    <button
                      onClick={() => setPaymentMethod("cash")}
                      className={`method-btn ${paymentMethod === "cash" ? "active" : ""}`}
                    >
                      <Wallet size={12} /> Tiền mặt
                    </button>
                    <button
                      onClick={() => setPaymentMethod("transfer")}
                      className={`method-btn ${paymentMethod === "transfer" ? "active" : ""}`}
                    >
                      <CreditCard size={12} /> Chuyển khoản
                    </button>
                  </div>
                  <div className="invoice-summary">
                    <span className="summary-label">Tổng cộng</span>
                    <span className="summary-total">
                      {formatMoney(
                        tables.find((t) => t.id === selectedTableId)?.total ||
                          0,
                      )}
                    </span>
                  </div>
                  <button
                    onClick={() => {
                      if (paymentMethod === "transfer") {
                        const table = tables.find(
                          (t) => t.id === selectedTableId,
                        );
                        if (table)
                          setQrModal({
                            isOpen: true,
                            tableId: selectedTableId,
                            tableName: table.name,
                            amount: table.total,
                          });
                      } else {
                        processPayment(selectedTableId);
                      }
                    }}
                    className={`checkout-btn ${paymentMethod}`}
                    disabled={isProcessing}
                  >
                    {paymentMethod === "transfer" ? (
                      <>
                        <QrCode size={14} /> Quét mã QR
                      </>
                    ) : (
                      <>
                        <DollarSign size={14} /> {isProcessing ? "Đang xử lý..." : "Hoàn tất"}
                      </>
                    )}
                  </button>
                </div>
              </div>
            ) : (
              <div className="empty-invoice">
                <Receipt size={26} />
                <p>Chọn bàn để thanh toán</p>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="history-section">
          <div className="history-filters">
            <div className="filter-title">
              <Filter size={13} /> Lọc dữ liệu
            </div>
            <div className="filter-controls">
              <select
                value={cashierTimeFilter}
                onChange={(e) => setCashierTimeFilter(e.target.value)}
                className="select-input"
              >
                <option value="day">Hôm nay</option>
                <option value="week">Tuần này</option>
                <option value="month">Tháng này</option>
                <option value="all">Tất cả</option>
              </select>
              <select
                value={filterPayment}
                onChange={(e) => setFilterPayment(e.target.value)}
                className="select-input"
              >
                <option value="all">Mọi phương thức</option>
                <option value="cash">Tiền mặt</option>
                <option value="transfer">Chuyển khoản</option>
              </select>
            </div>
          </div>
          <div className="stats-grid">
            <div className="stat-card total">
              <p className="stat-label">Tổng thu</p>
              <p className="stat-value">{formatMoney(cashierStats.total)}</p>
            </div>
            <div className="stat-card cash">
              <p className="stat-label">Tiền mặt</p>
              <p className="stat-value">{formatMoney(cashierStats.cash)}</p>
            </div>
            <div className="stat-card transfer">
              <p className="stat-label">Chuyển khoản</p>
              <p className="stat-value">{formatMoney(cashierStats.transfer)}</p>
            </div>
          </div>
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Mã HĐ</th>
                  <th>Thời gian</th>
                  <th>Bàn & Khách hàng</th>
                  <th>PTTT</th>
                  <th className="text-right">Số tiền</th>
                </tr>
              </thead>
              <tbody>
                {filteredInvoices.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="empty-row">
                      Không có dữ liệu.
                    </td>
                  </tr>
                ) : (
                  filteredInvoices.map((inv) => (
                    <tr key={inv.id}>
                      <td className="font-semibold">{inv.id}</td>
                      <td className="text-muted">{inv.time}</td>
                      <td>
                        <div className="history-cust-cell">
                          <span className="font-semibold">{inv.tableName}</span>
                          {inv.customer?.fullName && (
                            <span className="history-cust-name">
                              Khách: {inv.customer.fullName} (
                              {inv.customer.phone})
                            </span>
                          )}
                        </div>
                      </td>
                      <td>
                        <span className={`badge ${inv.method}`}>
                          {inv.method === "cash" ? "Tiền mặt" : "Chuyển khoản"}
                        </span>
                      </td>
                      <td className="text-right font-bold">
                        {formatMoney(inv.total)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {qrModal.isOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <button
              onClick={() => setQrModal({ ...qrModal, isOpen: false })}
              className="modal-close"
            >
              <X size={13} />
            </button>
            <div className="qr-container">
              <div className="qr-image-wrapper">
                <img
                  src={`https://img.vietqr.io/image/MB-0123456789-compact.png?amount=${qrModal.amount}&addInfo=Thanh toan ${qrModal.tableName.replace(/ /g, "%20")}&accountName=NHA HANG DEMO`}
                  alt="VietQR"
                />
              </div>
              <p className="qr-label">Số tiền</p>
              <p className="qr-amount">{formatMoney(qrModal.amount)}</p>
            </div>
            <button
              onClick={() => {
                processPayment(qrModal.tableId);
                setQrModal({ ...qrModal, isOpen: false });
              }}
              className="modal-confirm-btn"
            >
              <CheckCircle size={14} /> Xác nhận đã nhận tiền
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
