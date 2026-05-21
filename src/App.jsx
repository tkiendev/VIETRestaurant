import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";

// === nhân viên
import Layout from "./components/Layout";
import OrderPage from "./pages/OrderPage";
import KitchenPage from "./pages/KitchenPage";
import CashierPage from "./pages/CashierPage";

// ==== admin
import AdminPage from "./pages/admin/AdminPage";
import AdminLayout from "./components/admin/AdminLayout";
import AdminDashbroad from "./pages/admin/AdminDashboard";
import AdminMenu from "./pages/admin/AdminMenu";
import AdminCategory from "./pages/admin/AdminCategory";
import AdminTable from "./pages/admin/AdminTable";
import AdminEmployee from "./pages/admin/StaffPage";
import AdminCustomer from "./pages/admin/CustomerPage";
import AdminPayments from "./pages/admin/AdminPayments";
import AdminPurchases from "./pages/admin/AdminPurchases";
import AdminProfit from "./pages/admin/AdminProfit";

// ==== client
import ClientLayout from "./components/client/CustomerLayout";
import ClientHome from "./pages/client/Home";
import ClientMenu from "./pages/client/Menu";
import ClientReservation from "./pages/client/Reservation";
import ClientSupport from "./pages/client/Support";
import CustomerLogin from "./pages/client/CustomerLogin";
import { CustomerAuthProvider } from "./contexts/CustomerAuthContext";

// === test
import DemoChat from "./test/DemoChat";
import ProfilePage from "./pages/system/ProfilePage";
import SettingsPage from "./pages/system/SettingsPage";

import { AuthProvider } from "./contexts/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import LoginPage from "./pages/LoginPage";

import "./App.css";

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<LoginPage />} />

        <Route
          path="/customer-login"
          element={
            <CustomerAuthProvider>
              <CustomerLogin />
            </CustomerAuthProvider>
          }
        />

        <Route path="/" element={<ClientLayout />}>
          <Route index element={<ClientHome />} />
          <Route path="home" element={<ClientHome />} />
          <Route path="menu" element={<ClientMenu />} />
          <Route path="reservation" element={<ClientReservation />} />
          <Route path="support" element={<ClientSupport />} />
        </Route>

        <Route
          path="/system"
          element={
            <ProtectedRoute
              allowedRoles={["admin", "order", "bếp", "thu ngân"]}
            >
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/system/order" replace />} />

          <Route
            path="order"
            element={
              <ProtectedRoute allowedRoles={["order", "admin"]}>
                <OrderPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="kitchen"
            element={
              <ProtectedRoute allowedRoles={["bếp", "admin"]}>
                <KitchenPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="cashier"
            element={
              <ProtectedRoute allowedRoles={["thu ngân", "admin"]}>
                <CashierPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="admin"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route
              index
              path="dashboard"
              element={<AdminDashbroad />}
              replace
            />

            <Route path="test" element={<AdminPage />} />
            <Route path="menu" element={<AdminMenu />} />
            <Route path="categories" element={<AdminCategory />} />
            <Route path="tables" element={<AdminTable />} />
            <Route path="employees" element={<AdminEmployee />} />
            <Route path="customers" element={<AdminCustomer />} />
            <Route path="payments" element={<AdminPayments />} />
            <Route path="purchases" element={<AdminPurchases />} />
            <Route path="profit" element={<AdminProfit />} />
            <Route path="profile" element={<ProfilePage />} />
            <Route path="settings" element={<SettingsPage />} />
          </Route>
        </Route>

        <Route path="/test" element={<DemoChat />} />
      </Routes>
    </AuthProvider>
  );
}
