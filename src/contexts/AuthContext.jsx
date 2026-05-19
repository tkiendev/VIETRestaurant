import React, { createContext, useState, useEffect, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { getPermissionsForRole } from "../permissions";
import { API_URL } from "../config/api";

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

// Helper đọc localStorage an toàn
const readLocal = (key, parse = false) => {
  try {
    const val = localStorage.getItem(key);
    if (val === null) return null;
    return parse ? JSON.parse(val) : val;
  } catch {
    return null;
  }
};

export const AuthProvider = ({ children }) => {
  // Khởi tạo STATE trực tiếp từ localStorage ngay lập tức
  // → tránh race condition khi reload trang
  const [token, setToken] = useState(() => readLocal("token"));
  const [user, setUser] = useState(() => readLocal("user", true));
  const [role, setRole] = useState(() => readLocal("role"));
  const [permissions, setPermissions] = useState(() =>
    getPermissionsForRole(readLocal("role")),
  );
  // Flag: đã khởi tạo xong (dùng cho ProtectedRoute để tránh redirect sớm)
  const [isInitialized, setIsInitialized] = useState(true);

  const navigate = useNavigate();

  const setRoleWithPermissions = (roleName) => {
    setRole(roleName);
    setPermissions(getPermissionsForRole(roleName));
  };

  // Monkey-patch window.fetch để tự động đính token vào mọi request
  useEffect(() => {
    const originalFetch = window.fetch.bind(window);
    window.fetch = async (input, init = {}) => {
      try {
        const currentToken = localStorage.getItem("token");
        const headers = new Headers(init.headers || {});
        if (currentToken) {
          headers.set("Authorization", `Bearer ${currentToken}`);
        }
        const newInit = { ...init, headers };
        return await originalFetch(input, newInit);
      } catch (err) {
        return Promise.reject(err);
      }
    };

    return () => {
      window.fetch = originalFetch;
    };
  }, []);

  const login = async (username, password) => {
    try {
      const res = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      if (!res.ok) {
        const errorText = await res.text();
        throw new Error(errorText);
      }

      const data = await res.json();

      // Chuẩn hóa tên Role từ DB sang Key của Frontend
      let frontendRoleName = data.roleName || "";
      const normalizedDbRole = frontendRoleName.toLowerCase().trim();
      if (normalizedDbRole === "quản trị viên" || normalizedDbRole === "admin") {
        frontendRoleName = "admin";
      } else if (normalizedDbRole === "thu ngân") {
        frontendRoleName = "thu ngân";
      } else if (normalizedDbRole === "bếp" || normalizedDbRole === "chef") {
        frontendRoleName = "bếp";
      } else if (normalizedDbRole === "phục vụ" || normalizedDbRole === "order" || normalizedDbRole === "staff") {
        frontendRoleName = "order";
      }

      // Cập nhật state với role đã chuẩn hóa
      setToken(data.token);
      setUser(data.user);
      setRoleWithPermissions(frontendRoleName);

      // Lưu vào localStorage để persist qua reload
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      localStorage.setItem("role", frontendRoleName);

      // Điều hướng theo role đã chuẩn hóa
      if (frontendRoleName === "admin") navigate("/system/admin/dashboard");
      else if (frontendRoleName === "bếp") navigate("/system/kitchen");
      else if (frontendRoleName === "thu ngân") navigate("/system/cashier");
      else if (frontendRoleName === "order") navigate("/system/order");
      else navigate("/system/order");

      return true;
    } catch (error) {
      console.error("Login error:", error);
      throw error;
    }
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    setRole(null);
    setPermissions([]);
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("role");
    navigate("/login");
  };

  const can = (permission) => {
    if (!permission) return false;
    if (role === "admin") return true;
    return permissions.includes(permission);
  };

  const hasAnyPermission = (permissionsList = []) => {
    if (role === "admin") return true;
    return permissionsList.some((permission) =>
      permissions.includes(permission),
    );
  };

  // Helper fetch with auth — tự động đính token và xử lý 401
  const authFetch = async (url, options = {}) => {
    const currentToken = localStorage.getItem("token");
    const headers = {
      ...options.headers,
      ...(currentToken ? { Authorization: `Bearer ${currentToken}` } : {}),
    };
    const response = await fetch(url, { ...options, headers });
    if (response.status === 401) {
      logout();
    }
    return response;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        role,
        permissions,
        isInitialized,
        can,
        hasAnyPermission,
        login,
        logout,
        authFetch,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
