import React from "react";
import { useOutletContext, useNavigate } from "react-router-dom";
import {
  ChefHat,
  CheckCircle,
  Trash2,
  Flame,
  Clock,
  Utensils,
  CheckCheck,
  LogOut,
} from "lucide-react";
import { API_URL } from "../config/api";
import "./KitchenPage.css";

export default function KitchenPage() {
  const { globalState, updateGlobalState, showToast } = useOutletContext();
  const navigate = useNavigate();

  // Lấy trực tiếp từ global state, không cần fetch hay useEffect
  const kitchenOrders = globalState?.kitchenQueue || [];
  const tables = globalState?.tables || [];

  const updateKitchenStatus = async (order, newStatus) => {
    const mappedStatus =
      newStatus === "completed"
        ? "Hoàn thành"
        : newStatus === "cooking"
          ? "Đang chế biến"
          : "Chờ chế biến";

    try {
      // billId = 1 vì backend không bắt buộc billId phải đúng để cập nhật trạng thái món (chỉ cần kitchenOrderId)
      const res = await fetch(
        `${API_URL}/bills/1/kitchen-orders/${order.ticketId}/status?status=${encodeURIComponent(mappedStatus)}`,
        {
          method: "PUT",
        },
      );
      const data = await res.json();
      if (!data.success) throw new Error(data.message);
      // Không cần setGlobalState ở đây, Socket.IO sẽ tự lắng nghe và cập nhật giao diện
    } catch (error) {
      console.error("Lỗi cập nhật bếp:", error);
      showToast("Lỗi cập nhật trạng thái bếp: " + error.message, "error");
    }
  };

  const cancelItemByKitchen = (order) => {
    // Xóa khỏi hàng đợi bếp
    const newQueue = kitchenOrders.filter((k) => k.ticketId !== order.ticketId);

    // Xóa khỏi hóa đơn của bàn (để đồng bộ tiền bên Thu Ngân / Order)
    const newTables = tables.map((t) => {
      if (t.id === order.tableId) {
        const updatedItems = (t.orderedItems || []).filter(
          (item) => item.ticketId !== order.ticketId,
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

  // Phân loại các món theo trạng thái
  const pendingItems = kitchenOrders.filter((q) => q.status === "pending");
  const cookingItems = kitchenOrders.filter((q) => q.status === "cooking");
  const doneItems = kitchenOrders.filter((q) => q.status === "done");

  const renderTable = (items, type) => {
    if (items.length === 0) {
      return (
        <div className="section-empty">
          Chưa có món ăn nào trong khu vực này.
        </div>
      );
    }

    return (
      <div className="table-wrapper custom-scrollbar">
        <table className={`status-table ${type}`}>
          <thead>
            <tr>
              <th width="10%">Giờ</th>
              <th width="15%">Bàn</th>
              <th width="8%" className="text-center">
                SL
              </th>
              <th width="32%">Món ăn</th>
              <th width="20%">Ghi chú</th>
              <th width="15%" className="text-right">
                Thao tác
              </th>
            </tr>
          </thead>
          <tbody>
            {items.map((order) => (
              <tr key={order.ticketId}>
                <td className="col-time">
                  <Clock size={7} /> {order.time || "--:--"}
                </td>
                <td className="col-table">
                  <span className="table-name-badge">
                    {order.tableName || `Bàn ${order.tableId}`}
                  </span>
                </td>
                <td className="col-qty text-center">{order.qty}</td>
                <td className="col-item">{order.itemName}</td>
                <td className="col-note">
                  {order.note ? (
                    <span className="note-text">{order.note}</span>
                  ) : (
                    <span className="text-muted">-</span>
                  )}
                </td>
                <td className="col-actions text-right">
                  <div className="action-group">
                    {order.status === "pending" && (
                      <button
                        onClick={() => updateKitchenStatus(order, "cooking")}
                        className="btn-kds start"
                      >
                        <Flame size={8} /> Nấu
                      </button>
                    )}
                    {order.status === "cooking" && (
                      <button
                        onClick={() => updateKitchenStatus(order, "completed")}
                        className="btn-kds complete"
                      >
                        <CheckCircle size={8} /> Xong
                      </button>
                    )}
                    {order.status !== "done" && (
                      <button
                        onClick={() => cancelItemByKitchen(order)}
                        className="btn-kds cancel"
                      >
                        <Trash2 size={8} />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  return (
    <div className="kitchen-page fullscreen">
      <div className="kitchen-header">
        <div className="header-title-group">
          <span className="icon-wrapper warning">
            <ChefHat size={14} />
          </span>
          <h2 className="page-title">Màn hình Bếp KDS</h2>
        </div>

        <button onClick={() => navigate(-1)} className="btn-exit-kds">
          <LogOut size={9} /> Thoát KDS
        </button>
      </div>

      {kitchenOrders.length === 0 ? (
        <div className="kitchen-empty-global">
          <ChefHat size={40} className="empty-icon" />
          <h3 className="empty-title">Bếp đang rảnh rỗi</h3>
          <p className="empty-desc">
            Chưa có order nào được gửi xuống hoặc tất cả đã hoàn thành.
          </p>
        </div>
      ) : (
        <div className="kds-layout-grid">
          <div className="status-section cooking-section">
            <div className="section-header">
              <div className="section-header-title">
                <Flame size={10} />
                <h3>Đang Chế Biến</h3>
              </div>
              <span className="counter-badge">{cookingItems.length} món</span>
            </div>
            {renderTable(cookingItems, "cooking")}
          </div>

          <div className="status-section done-section">
            <div className="section-header">
              <div className="section-header-title">
                <CheckCheck size={10} />
                <h3>Đã Hoàn Thành</h3>
              </div>
              <span className="counter-badge">{doneItems.length} món</span>
            </div>
            {renderTable(doneItems, "done")}
          </div>

          <div className="status-section pending-section">
            <div className="section-header">
              <div className="section-header-title">
                <Utensils size={10} />
                <h3>Cần Nấu (Chờ xử lý)</h3>
              </div>
              <span className="counter-badge">{pendingItems.length} món</span>
            </div>
            {renderTable(pendingItems, "pending")}
          </div>
        </div>
      )}
    </div>
  );
}
