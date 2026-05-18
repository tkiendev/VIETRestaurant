import React, { useState, useEffect } from "react";
import { useOutletContext } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { API_URL } from "../config/api";
import {
  MonitorSmartphone,
  X,
  Plus,
  Minus,
  UtensilsCrossed,
  Trash2,
  ChefHat,
  Clock,
  Bell,
  CheckCheck,
  LayoutGrid,
  ShoppingCart,
} from "lucide-react";
import { formatMoney } from "../utils/helpers";
import "./OrderPage.css";

const API_MENU_URL = `${API_URL}/menu-items`;
const API_FLOORS_URL = `${API_URL}/floors`;
const API_AREAS_URL = `${API_URL}/areas`;
const API_TABLES_URL = `${API_URL}/tables`;

export default function OrderPage() {
  const { globalState, updateGlobalState, showToast } = useOutletContext();
  const { authFetch } = useAuth();
  const [apiData, setApiData] = useState({
    menu: [],
    floors: [],
    areas: [],
    tables: [],
  });

  // State cho panel thông báo bếp
  const [alertPanel, setAlertPanel] = useState(null); // { tableId, alerts[] }

  useEffect(() => {
    const fetchAllData = async () => {
      try {
        const [menu, floors, areas, tables] = await Promise.all([
          authFetch(API_MENU_URL).then((r) => r.json()),
          authFetch(API_FLOORS_URL).then((r) => r.json()),
          authFetch(API_AREAS_URL).then((r) => r.json()),
          authFetch(API_TABLES_URL).then((r) => r.json()),
        ]);
        setApiData({ menu, floors, areas, tables });
      } catch (error) {
        console.error("Lỗi tải dữ liệu API:", error);
      }
    };
    fetchAllData();
  }, []);

  const menu =
    apiData.menu.length > 0
      ? apiData.menu.map((m) => ({
          id: m.menuItemId,
          name: m.itemName,
          category: m.categoryName || "Chưa phân loại",
          price: m.price,
        }))
      : globalState?.menu || [];

  const kitchenQueue = globalState?.kitchenQueue || [];
  const tableAlerts = globalState?.tableAlerts || {};

  const tables =
    apiData.tables.length > 0
      ? apiData.tables.map((apiTable) => {
          const areaInfo = apiData.areas.find(
            (a) => a.areaId === apiTable.areaId,
          );
          const floorName = areaInfo?.floorName || "Tầng 1";
          const areaName = areaInfo?.areaName || "Khu vực chung";

          const gsTable =
            globalState?.tables?.find((gt) => gt.id === apiTable.tableId) || {};

          let uiStatus = "empty";
          if (apiTable.status === "Đang phục vụ") uiStatus = "serving";
          if (apiTable.status === "Đã đặt trước") uiStatus = "prebooked";

          if (gsTable.orderedItems?.length > 0) {
            uiStatus = gsTable.status || "serving";
          } else if (gsTable.status === "empty") {
            uiStatus = "empty";
          } else if (gsTable.status === "waiting") {
            uiStatus = "waiting";
          }

          return {
            ...gsTable,
            id: apiTable.tableId,
            name: apiTable.tableName,
            floor: floorName,
            area: areaName,
            status: uiStatus,
            total: gsTable.total || 0,
            orderedItems: gsTable.orderedItems || [],
            _apiData: apiTable,
          };
        })
      : (globalState?.tables || []).map((t) => ({
          ...t,
          floor: t.floor || "Tầng 1",
          area: t.area || "Khu vực chung",
        }));

  const [activeFloor, setActiveFloor] = useState("Tầng 1");
  const [activeArea, setActiveArea] = useState("Sảnh Chính");
  const [selectedTableId, setSelectedTableId] = useState(null);
  const [cart, setCart] = useState([]);
  const [orderTab, setOrderTab] = useState("cart");
  // Mobile: chuyển giữa màn hình "Bàn" và "Đặt món"
  const [mobileView, setMobileView] = useState("tables");

  const addToCart = (item) => {
    const existing = cart.find((c) => c.id === item.id);
    if (existing)
      setCart(
        cart.map((c) => (c.id === item.id ? { ...c, qty: c.qty + 1 } : c)),
      );
    else setCart([...cart, { ...item, qty: 1, note: "" }]);
  };
  const removeFromCart = (itemId) =>
    setCart(cart.filter((c) => c.id !== itemId));
  const updateCartQty = (itemId, qty) => {
    if (qty <= 0) removeFromCart(itemId);
    else setCart(cart.map((c) => (c.id === itemId ? { ...c, qty } : c)));
  };
  const updateCartNote = (itemId, note) =>
    setCart(cart.map((c) => (c.id === itemId ? { ...c, note } : c)));

  const submitOrderToKitchen = async () => {
    if (cart.length === 0) return;
    const selectedTable = tables.find((t) => t.id === selectedTableId);
    if (!selectedTable) return showToast("Lỗi: Bàn không tồn tại!", "error");

    try {
      let currentBillId = selectedTable.currentBillId;

      if (!currentBillId) {
        const billRes = await fetch(
          `${API_URL}/bills/create?tableId=${selectedTableId}`,
          { method: "POST" },
        );
        const billData = await billRes.json();
        if (!billData.success) throw new Error(billData.message);
        currentBillId = billData.bill.billID;

        const newTables = tables.map((t) =>
          t.id === selectedTableId ? { ...t, currentBillId } : t,
        );
        updateGlobalState({ tables: newTables });
      }

      const menuItems = cart.map((item) => ({
        menuItemId: item.id,
        quantity: item.qty,
        specialNote: item.note || "",
      }));

      const res = await fetch(
        `${API_URL}/orders/create?billId=${currentBillId}&tableId=${selectedTableId}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(menuItems),
        },
      );
      const data = await res.json();
      if (!data.success) throw new Error(data.message);

      setCart([]);
      setOrderTab("status");
      showToast("Đã gửi xuống Bếp", "success");
    } catch (error) {
      console.error("Lỗi gửi đơn hàng:", error);
      showToast("Có lỗi xảy ra khi tạo đơn: " + error.message, "error");
    }
  };

  const cancelOrderItem = (ticket) => {
    const newQueue = kitchenQueue.filter((k) => k.ticketId !== ticket.ticketId);
    const newTables = tables.map((t) => {
      if (t.id === ticket.tableId) {
        const updatedItems = (t.orderedItems || []).filter(
          (item) => item.ticketId !== ticket.ticketId,
        );
        return {
          ...t,
          total: updatedItems.reduce(
            (sum, item) => sum + (item.price || 0) * item.qty,
            0,
          ),
          orderedItems: updatedItems,
          status: updatedItems.length === 0 ? "empty" : t.status,
        };
      }
      return t;
    });
    updateGlobalState({ kitchenQueue: newQueue, tables: newTables });
    showToast("Đã hủy món", "info");
  };

  // Xóa alert của một bàn (sau khi nhân viên đã xem/xác nhận)
  const clearTableAlerts = (tableId) => {
    const newAlerts = { ...(globalState?.tableAlerts || {}) };
    delete newAlerts[tableId];
    updateGlobalState({ tableAlerts: newAlerts });
    setAlertPanel(null);
  };

  // Mở panel alert khi click vào bàn có alert
  const handleTableClick = (table) => {
    const alerts = tableAlerts[table.id];
    if (alerts && alerts.length > 0) {
      setAlertPanel({ tableId: table.id, tableName: table.name, alerts });
    }
    setSelectedTableId(table.id);
    setCart([]);
    setOrderTab("cart");
    // Trên mobile: chuyển sang màn đặt món sau khi chọn bàn
    setMobileView("order");
  };

  const floorsList = apiData.floors.map((f) => f.floorName);
  const currentFloor = floorsList.includes(activeFloor)
    ? activeFloor
    : floorsList[0] || "Tầng 1";

  const targetApiFloor = apiData.floors.find(
    (f) => f.floorName === currentFloor,
  );
  const areasList = apiData.areas
    .filter((a) => a.floorId === targetApiFloor?.floorId)
    .map((a) => a.areaName);
  const currentArea = areasList.includes(activeArea)
    ? activeArea
    : areasList[0] || "Khu vực chung";

  const filteredTables = tables.filter(
    (t) => t.floor === currentFloor && t.area === currentArea,
  );
  const selectedTable = tables.find((t) => t.id === selectedTableId);
  const cartTotal = cart.reduce((sum, i) => sum + i.price * i.qty, 0);

  // Đếm tổng alert của 1 area
  const getAreaAlertCount = (areaName) => {
    const areaTables = tables.filter(
      (t) => t.floor === currentFloor && t.area === areaName,
    );
    return areaTables.reduce((sum, t) => {
      const alerts = tableAlerts[t.id];
      return sum + (alerts ? alerts.length : 0);
    }, 0);
  };

  // Tổng alert toàn bộ
  const totalAlertCount = Object.values(tableAlerts).reduce(
    (sum, arr) => sum + (arr?.length || 0),
    0,
  );

  return (
    <div className="order-page">
      <div className="order-header">
        <div className="header-title-group">
          <span className="icon-wrapper rose">
            <MonitorSmartphone size={16} />
          </span>
          <h2 className="page-title">Phục vụ Phòng</h2>
          {totalAlertCount > 0 && (
            <div className="header-kitchen-alert">
              <Bell size={13} className="bell-shake" />
              <span>{totalAlertCount} món đã xong từ Bếp</span>
            </div>
          )}
        </div>
        {/* Hiển thị bàn đang chọn trên mobile */}
        {selectedTable && (
          <div className="header-selected-table">
            {selectedTable.name}
            {cart.length > 0 && (
              <span className="header-cart-badge">{cart.length}</span>
            )}
          </div>
        )}
      </div>

      <div className={`order-content mobile-view-${mobileView}`}>
        <div className="table-section">
          <div className="filters-container">
            <div className="table-filters floors">
              {floorsList.map((floor) => (
                <button
                  key={floor}
                  onClick={() => {
                    setActiveFloor(floor);
                    const tFloor = apiData.floors.find(
                      (f) => f.floorName === floor,
                    );
                    const tAreas = apiData.areas
                      .filter((a) => a.floorId === tFloor?.floorId)
                      .map((a) => a.areaName);
                    setActiveArea(tAreas[0] || "");
                  }}
                  className={`filter-button ${currentFloor === floor ? "active" : ""}`}
                >
                  {floor}
                </button>
              ))}
            </div>
            <div className="table-filters areas">
              {areasList.map((area) => {
                const areaAlerts = getAreaAlertCount(area);
                return (
                  <button
                    key={area}
                    onClick={() => setActiveArea(area)}
                    className={`filter-button outline ${currentArea === area ? "active" : ""}`}
                  >
                    {area}
                    {areaAlerts > 0 && (
                      <span className="area-alert-badge">{areaAlerts}</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="tables-grid custom-scrollbar">
            {filteredTables.map((table) => {
              const tableAlertList = tableAlerts[table.id] || [];
              const hasAlert = tableAlertList.length > 0;
              return (
                <div
                  key={table.id}
                  onClick={() => handleTableClick(table)}
                  className={`table-card ${table.status} ${selectedTableId === table.id ? "selected" : ""} ${hasAlert ? "has-alert" : ""}`}
                >
                  {hasAlert && (
                    <div className="table-alert-badge">
                      {tableAlertList.length}
                    </div>
                  )}
                  <div className="table-card-top">
                    <div className="table-name">{table.name}</div>
                    <div className="table-status">
                      {hasAlert
                        ? "🍽️ Có món xong"
                        : table.status === "empty"
                          ? "Trống"
                          : table.status === "waiting"
                            ? "Chờ món"
                            : "Đang phục vụ"}
                    </div>
                  </div>
                  <div className="table-total">
                    {table.total > 0 ? formatMoney(table.total) : "0 ₫"}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="menu-cart-section">
          <div className="tabs-container">
            <button
              onClick={() => setOrderTab("cart")}
              className={`tab-button ${orderTab === "cart" ? "active" : ""}`}
            >
              Thực đơn &amp; Đặt món
            </button>
            <button
              onClick={() => setOrderTab("status")}
              className={`tab-button ${orderTab === "status" ? "active" : ""}`}
            >
              Trạng thái Bếp
            </button>
          </div>

          {orderTab === "cart" ? (
            <div className="cart-layout">
              <div className="menu-container custom-scrollbar">
                {menu.map((item) => (
                  <div key={item.id} className="menu-item">
                    <div className="menu-item-info">
                      <div className="menu-item-name">{item.name}</div>
                      <div className="menu-item-category">{item.category}</div>
                    </div>
                    <div className="menu-item-action">
                      <div className="menu-item-price">
                        {formatMoney(item.price)}
                      </div>
                      <button
                        onClick={() => addToCart(item)}
                        className="btn-add-item"
                      >
                        <Plus size={12} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <div className="cart-container">
                <div className="cart-header">
                  <h3 className="cart-title">
                    {selectedTable
                      ? `Order: ${selectedTable.name}`
                      : "Chưa chọn bàn"}
                  </h3>
                </div>
                <div className="cart-items custom-scrollbar">
                  {cart.length === 0 ? (
                    <div className="cart-empty">
                      <UtensilsCrossed size={20} />
                      <p>Vui lòng chọn món</p>
                    </div>
                  ) : (
                    cart.map((item) => (
                      <div key={item.id} className="cart-item">
                        <div className="cart-item-details">
                          <div className="cart-item-name">{item.name}</div>
                          <div className="cart-item-price">
                            {formatMoney(item.price)}
                          </div>
                        </div>
                        <div className="cart-item-note-container">
                          <input
                            type="text"
                            placeholder="Ghi chú..."
                            value={item.note || ""}
                            onChange={(e) =>
                              updateCartNote(item.id, e.target.value)
                            }
                            className="cart-item-note-input"
                          />
                        </div>
                        <div className="cart-item-actions">
                          <div className="qty-controls">
                            <button
                              onClick={() =>
                                updateCartQty(item.id, item.qty - 1)
                              }
                              className="btn-qty"
                            >
                              <Minus size={9} />
                            </button>
                            <span className="qty-display">{item.qty}</span>
                            <button
                              onClick={() =>
                                updateCartQty(item.id, item.qty + 1)
                              }
                              className="btn-qty"
                            >
                              <Plus size={9} />
                            </button>
                          </div>
                          <div className="cart-item-total">
                            {formatMoney(item.price * item.qty)}
                          </div>
                          <button
                            onClick={() => removeFromCart(item.id)}
                            className="btn-remove"
                          >
                            <Trash2 size={10} />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
                <div className="cart-summary">
                  <div className="summary-row total">
                    <span>Tổng cộng:</span>
                    <span className="total-amount">
                      {formatMoney(cartTotal)}
                    </span>
                  </div>
                  <button
                    onClick={submitOrderToKitchen}
                    className="btn-submit-order"
                    disabled={!selectedTableId || cart.length === 0}
                  >
                    <ChefHat size={13} /> Gửi {cart.length} món xuống Bếp
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="kitchen-queue custom-scrollbar">
              {kitchenQueue.filter((k) => k.tableId === selectedTableId)
                .length === 0 ? (
                <div className="cart-empty">Không có món đang chờ</div>
              ) : (
                kitchenQueue
                  .filter((k) => k.tableId === selectedTableId)
                  .map((ticket) => (
                    <div
                      key={ticket.ticketId}
                      className={`queue-item ${ticket.status}`}
                    >
                      <div className="queue-info">
                        <div className="queue-table">
                          {ticket.tableName}{" "}
                          <span className="queue-time">
                            <Clock size={8} /> {ticket.time}
                          </span>
                        </div>
                        <div className="queue-item-name">
                          <span className="qty-badge">{ticket.qty}x</span>{" "}
                          {ticket.itemName}
                        </div>
                        {ticket.note && (
                          <div className="queue-item-note">
                            Ghi chú: {ticket.note}
                          </div>
                        )}
                        <div className="queue-status-text">
                          {ticket.status === "pending"
                            ? "Đang chờ bếp"
                            : ticket.status === "cooking"
                              ? "Đang chế biến"
                              : "✅ Đã xong — Mang ra cho khách"}
                        </div>
                      </div>
                      {ticket.status === "pending" && (
                        <button
                          onClick={() => cancelOrderItem(ticket)}
                          className="btn-cancel-ticket"
                        >
                          Hủy món
                        </button>
                      )}
                    </div>
                  ))
              )}
            </div>
          )}
        </div>
      </div>

      {/* === BOTTOM NAV BAR (mobile only) === */}
      <div className="mobile-bottom-nav">
        <button
          className={`mobile-nav-btn ${mobileView === "tables" ? "active" : ""}`}
          onClick={() => setMobileView("tables")}
        >
          <LayoutGrid size={20} />
          <span>Chọn Bàn</span>
          {totalAlertCount > 0 && (
            <span className="mobile-nav-badge">{totalAlertCount}</span>
          )}
        </button>
        <button
          className={`mobile-nav-btn ${mobileView === "order" ? "active" : ""}`}
          onClick={() => setMobileView("order")}
        >
          <ShoppingCart size={20} />
          {cart.length > 0 && (
            <span className="mobile-nav-badge">{cart.length}</span>
          )}
          <span>{selectedTable ? `${selectedTable.name}` : "Đặt món"}</span>
        </button>
      </div>

      {/* === PANEL THÔNG BÁO BẾP === */}
      {alertPanel && (
        <div
          className="alert-panel-overlay"
          onClick={() => setAlertPanel(null)}
        >
          <div className="alert-panel" onClick={(e) => e.stopPropagation()}>
            <div className="alert-panel-header">
              <div className="alert-panel-title">
                <ChefHat size={16} />
                <span>Món đã xong — {alertPanel.tableName}</span>
              </div>
              <button
                className="alert-panel-close"
                onClick={() => setAlertPanel(null)}
              >
                <X size={14} />
              </button>
            </div>
            <div className="alert-panel-body">
              {alertPanel.alerts.map((a, idx) => (
                <div key={idx} className="alert-item">
                  <div className="alert-item-icon">🍽️</div>
                  <div className="alert-item-info">
                    <div className="alert-item-name">
                      <span className="qty-badge">{a.qty}x</span> {a.itemName}
                    </div>
                    <div className="alert-item-time">
                      {a.time} — Sẵn sàng phục vụ
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="alert-panel-footer">
              <button
                className="btn-confirm-served"
                onClick={() => clearTableAlerts(alertPanel.tableId)}
              >
                <CheckCheck size={14} />
                Đã mang ra cho khách
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
