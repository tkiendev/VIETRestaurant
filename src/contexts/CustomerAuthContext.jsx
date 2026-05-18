import React, { createContext, useState, useContext } from "react";
import { API_URL } from "../config/api";

const CustomerAuthContext = createContext();
export const useCustomerAuth = () => useContext(CustomerAuthContext);

const read = (key, parse = false) => {
  try {
    const v = localStorage.getItem(key);
    if (!v) return null;
    return parse ? JSON.parse(v) : v;
  } catch {
    return null;
  }
};

export const CustomerAuthProvider = ({ children }) => {
  const [customer, setCustomer] = useState(() => read("customer_user", true));
  const [cToken, setCToken] = useState(() => read("customer_token"));

  const loginCustomer = async (username, password) => {
    const res = await fetch(`${API_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
    if (!res.ok) {
      const txt = await res.text();
      throw new Error(txt || "Đăng nhập thất bại");
    }
    const data = await res.json();
    // Chỉ cho customer login ở trang này (roleName rỗng hoặc "customer")
    if (data.roleName && data.roleName !== "customer" && data.roleName !== "") {
      throw new Error("Tài khoản này không phải tài khoản khách hàng.");
    }
    setCustomer(data.user);
    setCToken(data.token);
    localStorage.setItem("customer_token", data.token);
    localStorage.setItem("customer_user", JSON.stringify(data.user));
    return data;
  };

  const registerCustomer = async (form) => {
    const res = await fetch(`${API_URL}/auth/register-customer`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (!res.ok || data.success === false) {
      throw new Error(data.message || "Đăng ký thất bại");
    }
    setCustomer(data.user);
    setCToken(data.token);
    localStorage.setItem("customer_token", data.token);
    localStorage.setItem("customer_user", JSON.stringify(data.user));
    return data;
  };

  const logoutCustomer = () => {
    setCustomer(null);
    setCToken(null);
    localStorage.removeItem("customer_token");
    localStorage.removeItem("customer_user");
  };

  return (
    <CustomerAuthContext.Provider
      value={{
        customer,
        cToken,
        loginCustomer,
        registerCustomer,
        logoutCustomer,
      }}
    >
      {children}
    </CustomerAuthContext.Provider>
  );
};
