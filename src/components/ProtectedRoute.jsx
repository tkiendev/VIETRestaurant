import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

export default function ProtectedRoute({
  children,
  allowedRoles,
  allowedPermissions,
}) {
  const { token, role, can, isInitialized } = useAuth();

  // Chờ AuthContext khởi tạo xong trước khi quyết định redirect
  // (dự phòng trong trường hợp isInitialized là async sau này)
  if (!isInitialized) {
    return null; // hoặc <LoadingSpinner />
  }

  // Chưa đăng nhập → về trang login
  if (!token) {
    return <Navigate to="/login" replace />;
  }

  // Admin được phép vào tất cả
  if (role === "admin") {
    return children;
  }

  // Kiểm tra permission cụ thể (nếu có)
  if (
    allowedPermissions &&
    !allowedPermissions.some((permission) => can(permission))
  ) {
    return <Navigate to="/system" replace />;
  }

  // Kiểm tra role
  if (allowedRoles && !allowedRoles.includes(role)) {
    return <Navigate to="/system" replace />;
  }

  return children;
}
