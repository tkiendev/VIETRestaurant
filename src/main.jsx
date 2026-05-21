import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import "./index.css";
import { loadSettings, applySettings } from "./hooks/useSettings.js";

// Áp dụng cài đặt đã lưu ngay khi app khởi động (trước khi render)
applySettings(loadSettings());


ReactDOM.createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>,
);
