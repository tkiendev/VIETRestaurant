import React from "react";
import { Outlet } from "react-router-dom";
import { CustomerAuthProvider } from "../../contexts/CustomerAuthContext";
import "./CustomerLayout.css";

import CustomerNavbar from "./Header";
import CustomerFooter from "./Footer";

export default function CustomerLayout() {
  return (
    <CustomerAuthProvider>
      <div className="customer-layout-container">
        <CustomerNavbar />
        <main className="customer-main-content">
          <Outlet />
        </main>
        <CustomerFooter />
      </div>
    </CustomerAuthProvider>
  );
}
