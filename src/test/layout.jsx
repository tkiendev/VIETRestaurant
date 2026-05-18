import React, { useState, useEffect } from "react";
import { Outlet } from "react-router-dom";
import { socket } from "./socket"; // Import file cấu hình socket
import Header from "./Header";

export default function Layout() {
  const [globalState, setGlobalState] = useState({
    kitchenQueue: [],
    tables: [],
    invoices: [],
  });

  const updateGlobalState = (newData) => {
    setGlobalState((prev) => ({ ...prev, ...newData }));
  };

  useEffect(() => {
    // 1. Kết nối socket
    socket.connect();

    socket.on("connect", () => {
      console.log("Đã kết nối Socket.IO thành công!");
    });

    // 2. Lắng nghe sự kiện "Bếp có món mới" từ Backend
    socket.on("new_kitchen_order", (newOrderData) => {
      setGlobalState((prev) => ({
        ...prev,
        kitchenQueue: [...prev.kitchenQueue, newOrderData],
      }));
      // Có thể gọi hàm showToast báo hiệu có đơn mới ở đây
    });

    // 3. Lắng nghe sự kiện đổi trạng thái bàn (Dành cho thu ngân/admin)
    socket.on("table_status_changed", (tableId) => {
      // Logic gọi lại API hoặc update state bàn
    });

    // Cleanup khi component unmount
    return () => {
      socket.off("connect");
      socket.off("new_kitchen_order");
      socket.off("table_status_changed");
      socket.disconnect();
    };
  }, []);

  return (
    <div className="layout-container">
      <Header />
      <main>
        <Outlet context={{ globalState, updateGlobalState }} />
      </main>
    </div>
  );
}
