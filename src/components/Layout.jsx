import React, { useState, useEffect, useRef } from "react";
import { useAuth } from "../contexts/AuthContext";
import { Outlet } from "react-router-dom";
import Header from "./Header";
import { CheckCircle, X, ChefHat } from "lucide-react";
import io from "socket.io-client";
import { API_URL, SOCKET_URL } from "../config/api";
import "./Layout.css";

export default function Layout() {
  // 1. Khởi tạo state cục bộ
  const [globalState, setGlobalState] = useState({
    kitchenQueue: [],
    tables: [],
    menu: [],
    // tableAlerts: { [tableId]: [{ ticketId, itemName, qty, tableName, time }] }
    // Dùng để hiển thị dấu đỏ trên bàn khi có món bếp xong
    tableAlerts: {},
  });

  const [isLoading, setIsLoading] = useState(false);

  const updateGlobalState = (newData) => {
    setGlobalState((prevState) => ({
      ...prevState,
      ...newData,
    }));
  };

  // Toast state
  const [toast, setToast] = useState({
    show: false,
    message: "",
    type: "success",
  });

  // Dùng ref để có thể gọi showToast bên trong useEffect (closure)
  const showToastRef = useRef(null);

  const showToast = (message, type = "success") => {
    setToast({ show: true, message, type });
    setTimeout(
      () => setToast({ show: false, message: "", type: "success" }),
      4000,
    );
  };

  // Gán ref ngay sau khi khai báo hàm
  showToastRef.current = showToast;

  const { authFetch } = useAuth();

  useEffect(() => {
    // Lấy trạng thái hoạt động khi vừa tải trang
    authFetch(`${API_URL}/system/active-state`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          updateGlobalState({
            tables: data.tables,
            kitchenQueue: data.kitchenQueue,
          });
        }
      })
      .catch((err) => console.error("Lỗi lấy trạng thái nhà hàng:", err));

    const socket = io(SOCKET_URL);

    socket.on("connect", () => {
      console.log("Connected to Socket.IO server!");
    });

    socket.on("order_created", (data) => {
      console.log("order_created received:", data);
      setGlobalState((prev) => {
        const newTicket = {
          ticketId: data.kitchenOrderId,
          tableId: data.tableId,
          tableName: `Bàn ${data.tableId}`,
          itemId: data.menuItemId,
          itemName: data.itemName,
          qty: data.quantity,
          price: data.unitPrice,
          note: data.specialNote,
          status: "pending",
          time: new Date().toLocaleTimeString("vi-VN", {
            hour: "2-digit",
            minute: "2-digit",
          }),
        };
        const newQueue = [...prev.kitchenQueue, newTicket];

        const newTables = prev.tables.map((t) => {
          if (t.id === data.tableId) {
            return {
              ...t,
              status: "serving",
              orderedItems: [...(t.orderedItems || []), newTicket],
              total: (t.total || 0) + data.unitPrice * data.quantity,
            };
          }
          return t;
        });

        if (!newTables.find((t) => t.id === data.tableId)) {
          newTables.push({
            id: data.tableId,
            name: `Bàn ${data.tableId}`,
            status: "serving",
            orderedItems: [newTicket],
            total: data.unitPrice * data.quantity,
          });
        }

        return { ...prev, kitchenQueue: newQueue, tables: newTables };
      });
    });

    socket.on("kitchen_status_updated", (data) => {
      console.log("kitchen_status_updated received:", data);
      const mappedStatus =
        data.newStatus === "Hoàn thành"
          ? "done"
          : data.newStatus === "Đang chế biến"
            ? "cooking"
            : "pending";

      setGlobalState((prev) => {
        const newQueue = prev.kitchenQueue.map((ticket) =>
          ticket.ticketId === data.kitchenOrderId
            ? { ...ticket, status: mappedStatus }
            : ticket,
        );

        // Nếu món hoàn thành → thêm vào tableAlerts để OrderPage hiển thị badge đỏ
        let newTableAlerts = { ...prev.tableAlerts };
        if (mappedStatus === "done" && data.tableId) {
          const alertEntry = {
            ticketId: data.kitchenOrderId,
            itemName: data.itemName,
            qty: data.quantity,
            tableName: data.tableName || `Bàn ${data.tableId}`,
            time: new Date().toLocaleTimeString("vi-VN", {
              hour: "2-digit",
              minute: "2-digit",
            }),
          };
          const existing = newTableAlerts[data.tableId] || [];
          newTableAlerts[data.tableId] = [...existing, alertEntry];
        }

        return { ...prev, kitchenQueue: newQueue, tableAlerts: newTableAlerts };
      });

      // Hiển thị toast thông báo khi có món bếp xong
      if (mappedStatus === "done") {
        const tableName = data.tableName || `Bàn ${data.tableId}`;
        showToastRef.current?.(
          `🍽️ ${tableName}: "${data.itemName}" (x${data.quantity}) đã xong!`,
          "kitchen",
        );
      }
    });

    socket.on("payment_completed", (data) => {
      console.log("payment_completed received:", data);
      setGlobalState((prev) => {
        const newQueue = prev.kitchenQueue.filter(
          (k) => k.tableId !== data.tableId,
        );
        const newTables = prev.tables.map((t) =>
          t.id === data.tableId
            ? { ...t, status: "empty", total: 0, orderedItems: [] }
            : t,
        );

        // Xóa alert của bàn đã thanh toán
        const newTableAlerts = { ...prev.tableAlerts };
        delete newTableAlerts[data.tableId];

        const newInvoice = {
          id: `INV-${data.billId}`,
          tableName: `Bàn ${data.tableId}`,
          total: data.amountPaid,
          method: data.paymentMethod === "Tiền mặt" ? "cash" : "transfer",
          time: new Date().toLocaleString("vi-VN", {
            hour: "2-digit",
            minute: "2-digit",
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
          }),
          timestamp: Date.now(),
        };
        const newInvoices = [newInvoice, ...(prev.invoices || [])];

        return {
          ...prev,
          kitchenQueue: newQueue,
          tables: newTables,
          invoices: newInvoices,
          tableAlerts: newTableAlerts,
        };
      });
    });

    socket.on("table_status_changed", (data) => {
      console.log("table_status_changed received:", data);
      setGlobalState((prev) => {
        const newStatus =
          data.newStatus === "Trống"
            ? "empty"
            : data.newStatus === "Đang phục vụ"
              ? "serving"
              : "empty";
        const newTables = prev.tables.map((t) => {
          if (t.id === data.tableId) {
            if (newStatus === "empty") {
              return { ...t, status: newStatus, total: 0, orderedItems: [] };
            }
            return { ...t, status: newStatus };
          }
          return t;
        });
        return { ...prev, tables: newTables };
      });
    });

    socket.on("kitchen_order_cancelled", (data) => {
      console.log("kitchen_order_cancelled received:", data);
      setGlobalState((prev) => {
        const newQueue = prev.kitchenQueue.filter(
          (k) => k.ticketId !== data.kitchenOrderId,
        );

        const newTables = prev.tables.map((t) => {
          if (t.id === data.tableId) {
            const updatedItems = (t.orderedItems || []).filter(
              (item) => item.ticketId !== data.kitchenOrderId,
            );
            const statusMapped = data.newTableStatus === "empty" ? "empty" : t.status;
            return {
              ...t,
              total: data.newTotal !== undefined ? data.newTotal : updatedItems.reduce(
                (sum, item) => sum + (item.price || 0) * item.qty,
                0,
              ),
              orderedItems: updatedItems,
              status: statusMapped,
            };
          }
          return t;
        });

        const newTableAlerts = { ...prev.tableAlerts };
        if (newTableAlerts[data.tableId]) {
          newTableAlerts[data.tableId] = newTableAlerts[data.tableId].filter(
            (alert) => alert.ticketId !== data.kitchenOrderId,
          );
        }

        return {
          ...prev,
          kitchenQueue: newQueue,
          tables: newTables,
          tableAlerts: newTableAlerts,
        };
      });
    });

    return () => socket.disconnect();
  }, []);

  if (isLoading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <h2 className="loading-text">Đang đồng bộ dữ liệu...</h2>
      </div>
    );
  }

  const kitchenAlertCount = (globalState?.kitchenQueue || []).filter(
    (k) => k.status !== "done",
  ).length;

  return (
    <div className="layout-container">
      <Header kitchenAlertCount={kitchenAlertCount} />

      <main>
        {/* Truyền state và hàm update xuống các Router con */}
        <Outlet context={{ globalState, updateGlobalState, showToast }} />
      </main>

      {toast.show && (
        <div className={`toast-container ${toast.type}`}>
          <div className={`toast-icon ${toast.type}`}>
            {toast.type === "error" ? (
              <X size={16} />
            ) : toast.type === "kitchen" ? (
              <ChefHat size={16} />
            ) : (
              <CheckCircle size={16} />
            )}
          </div>
          <span className="toast-message">{toast.message}</span>
        </div>
      )}
    </div>
  );
}
