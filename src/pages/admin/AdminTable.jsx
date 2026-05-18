import React, { useState, useEffect } from "react";
import { useOutletContext } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { API_URL } from "../../config/api";
import {
  Map,
  Plus,
  X,
  Pencil,
  Trash2,
  AlertTriangle,
  User as UserIcon,
  Timer,
  CheckCircle2,
  Utensils,
  Zap,
} from "lucide-react";
import "./AdminTable.css";

const API_FLOORS_URL = `${API_URL}/floors`;
const API_AREAS_URL = `${API_URL}/areas`;
const API_TABLES_URL = `${API_URL}/tables`;

export default function TablePage() {
  const { globalState } = useOutletContext() || {};

  // =========================================================================
  // 2. STATES
  // =========================================================================
  const [floors, setFloors] = useState([]);
  const [areas, setAreas] = useState([]);
  const [apiTables, setApiTables] = useState([]);

  const [modal, setModal] = useState({ isOpen: false, type: "", data: null });
  const [formData, setFormData] = useState({
    id: null,
    floorId: null,
    areaId: null,
    name: "",
    capacity: 4,
    status: "empty",
    floorName: "",
    areaName: "",
  });

  // =========================================================================
  // 3. API FETCHING LOGIC
  // =========================================================================
  const { authFetch } = useAuth();
  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [resFloors, resAreas, resTables] = await Promise.all([
        authFetch(API_FLOORS_URL).then((r) => r.json()),
        authFetch(API_AREAS_URL).then((r) => r.json()),
        authFetch(API_TABLES_URL).then((r) => r.json()),
      ]);

      setFloors(resFloors);
      setAreas(resAreas);
      setApiTables(resTables);
    } catch (error) {
      console.error("Lỗi khi tải dữ liệu:", error);
    }
  };

  const tables = apiTables.map((t) => {
    const gsTable =
      globalState?.tables?.find((gt) => gt.id === t.tableId) || {};

    let uiStatus = gsTable.status || "empty";
    if (uiStatus === "empty") {
      if (t.status === "Đang phục vụ") uiStatus = "serving";
      if (t.status === "Đã đặt trước") uiStatus = "prebooked";
    }

    let servingDetails = null;
    if (uiStatus === "serving" || uiStatus === "waiting") {
      const items =
        gsTable.orderedItems && gsTable.orderedItems.length > 0
          ? gsTable.orderedItems.map((item) => ({
              name: item.itemName,
              qty: item.qty,
              status:
                item.status === "pending"
                  ? "Đang chờ bếp"
                  : item.status === "cooking"
                    ? "Đang chế biến"
                    : "Đã lên món",
              price: item.price,
            }))
          : [];

      servingDetails = {
        waiter: "Nhân viên (Hệ thống)",
        timeIn: items[0]?.time || "",
        items: items,
        totalTemp: gsTable.total || 0,
      };
    }

    return {
      id: t.tableId,
      areaId: t.areaId,
      name: t.tableName,
      capacity: t.capacity,
      status: uiStatus,
      servingDetails: servingDetails,
    };
  });

  // =========================================================================
  // 4. MODAL CONTROLS
  // =========================================================================
  const openModal = (type, data = null) => {
    if (type === "table_click") {
      if (data.status === "serving" || data.status === "waiting") {
        setModal({ isOpen: true, type: "table_detail", data: data });
        return;
      }
      setFormData({ ...data });
      setModal({ isOpen: true, type: "table_edit", data });
      return;
    }

    if (type === "floor_add") {
      setFormData({
        id: null,
        floorId: null,
        areaId: null,
        name: "",
        capacity: 4,
        status: "empty",
        floorName: "",
        areaName: "",
      });
    } else if (type === "area_add") {
      setFormData({
        id: null,
        floorId: data.floorId,
        areaId: null,
        name: "",
        capacity: 4,
        status: "empty",
        floorName: data.floorName,
        areaName: "",
      });
    } else if (type === "table_add") {
      setFormData({
        id: null,
        floorId: data.floor.floorId,
        areaId: data.area.areaId,
        name: "",
        capacity: 4,
        status: "empty",
        floorName: data.floor.floorName,
        areaName: data.area.areaName,
      });
    }

    setModal({ isOpen: true, type, data });
  };

  // =========================================================================
  // 5. XỬ LÝ LƯU (API CALLS)
  // =========================================================================
  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (modal.type === "floor_add") {
        await authFetch(API_FLOORS_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ floorName: formData.name, description: "" }),
        });
      } else if (modal.type === "area_add") {
        await authFetch(API_AREAS_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            floorId: formData.floorId,
            areaName: formData.name,
            description: "",
          }),
        });
      } else if (modal.type === "table_add") {
        await authFetch(API_TABLES_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            areaId: formData.areaId,
            tableName: formData.name,
            capacity: parseInt(formData.capacity),
            status: "Trống",
          }),
        });
      } else if (modal.type === "table_edit") {
        let beStatus = "Trống";
        if (formData.status === "serving") beStatus = "Đang phục vụ";
        if (formData.status === "prebooked") beStatus = "Đã đặt trước";

        await authFetch(`${API_TABLES_URL}/${formData.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            areaId: formData.areaId,
            tableName: formData.name,
            capacity: parseInt(formData.capacity),
            status: beStatus,
          }),
        });
      }

      await fetchData();
      setModal({ isOpen: false, type: "", data: null });
    } catch (error) {
      console.error("Lỗi khi lưu:", error);
      alert("Có lỗi xảy ra khi lưu dữ liệu!");
    }
  };

  // =========================================================================
  // 6. XÓA DỮ LIỆU
  // =========================================================================
  const handleDeleteTable = async () => {
    try {
      await authFetch(`${API_TABLES_URL}/${modal.data.id}`, {
        method: "DELETE",
      });
      await fetchData();
      setModal({ isOpen: false, type: "", data: null });
    } catch (error) {
      alert("Có lỗi xảy ra khi xóa bàn!");
    }
  };

  const handleDeleteArea = async () => {
    try {
      const response = await authFetch(
        `${API_AREAS_URL}/${modal.data.areaId}`,
        {
          method: "DELETE",
        },
      );
      if (!response.ok) {
        alert("Không thể xóa Khu vực này! Vui lòng xóa hết Bàn trước.");
        return;
      }
      await fetchData();
      setModal({ isOpen: false, type: "", data: null });
    } catch (error) {
      alert("Lỗi kết nối khi xóa khu vực.");
    }
  };

  const handleDeleteFloor = async () => {
    try {
      const response = await authFetch(
        `${API_FLOORS_URL}/${modal.data.floorId}`,
        {
          method: "DELETE",
        },
      );
      if (!response.ok) {
        alert("Không thể xóa Tầng này! Vui lòng xóa hết Khu vực & Bàn trước.");
        return;
      }
      await fetchData();
      setModal({ isOpen: false, type: "", data: null });
    } catch (error) {
      alert("Lỗi kết nối khi xóa tầng.");
    }
  };

  return (
    <div className="vr-matrix-container vr-fade-in">
      {/* NAVBAR */}
      <div className="vr-matrix-nav">
        <div className="vr-nav-left">
          <div className="vr-nav-icon">
            <Map size={14} />
          </div>
          <h2 className="vr-nav-title">
            Quản lý Ma trận Nhà hàng ({tables.length})
          </h2>
        </div>
        <button
          onClick={() => openModal("floor_add")}
          className="vr-btn-solid-success vr-btn-sm"
        >
          <Plus size={12} /> Thêm Tầng
        </button>
      </div>

      {/* MATRIX BODY */}
      <div className="vr-matrix-body vr-scrollbar">
        {floors.map((floor) => (
          <div key={floor.floorId} className="vr-matrix-row">
            <div className="vr-floor-aside">
              <span className="vr-floor-label">{floor.floorName}</span>
              <div className="vr-floor-tools">
                <Plus
                  size={12}
                  onClick={() => openModal("area_add", floor)}
                  className="vr-icon-add"
                />
                <Trash2
                  size={12}
                  onClick={() =>
                    setModal({
                      isOpen: true,
                      type: "deleteFloor",
                      data: floor,
                    })
                  }
                  className="vr-icon-del"
                />
              </div>
            </div>

            <div className="vr-area-scroll vr-scrollbar">
              {areas
                .filter((a) => a.floorId === floor.floorId)
                .map((area) => (
                  <div key={area.areaId} className="vr-area-cell">
                    <div className="vr-area-mini-title">
                      <p>{area.areaName}</p>
                      <div
                        style={{
                          display: "flex",
                          gap: "8px",
                          alignItems: "center",
                        }}
                      >
                        <Plus
                          size={10}
                          onClick={() =>
                            openModal("table_add", {
                              floor: floor,
                              area: area,
                            })
                          }
                          className="vr-text-success vr-hover-scale"
                          style={{ cursor: "pointer" }}
                        />
                        <Trash2
                          size={10}
                          onClick={() =>
                            setModal({
                              isOpen: true,
                              type: "deleteArea",
                              data: area,
                            })
                          }
                          className="vr-text-danger vr-hover-scale"
                          style={{ cursor: "pointer" }}
                        />
                      </div>
                    </div>
                    <div className="vr-mini-grid">
                      {tables
                        .filter((t) => t.areaId === area.areaId)
                        .map((tb) => (
                          <div
                            key={tb.id}
                            onClick={() => openModal("table_click", tb)}
                            className={`vr-m-pill m-status-${tb.status}`}
                          >
                            {tb.name}
                            {(tb.status === "serving" ||
                              tb.status === "waiting") && (
                              <div className="vr-m-indicator">
                                <Zap size={8} />
                              </div>
                            )}
                          </div>
                        ))}
                    </div>
                  </div>
                ))}
            </div>
          </div>
        ))}
      </div>

      {/* MODALS LAYER */}
      {modal.isOpen && (
        <div className="vr-modal-overlay">
          {/* 1. MODAL CHI TIẾT PHỤC VỤ */}
          {modal.type === "table_detail" && (
            <div className="vr-modal-content vr-modal-md">
              <div className="vr-modal-header">
                <h3 className="vr-modal-title">
                  Phục vụ: Bàn {modal.data.name}
                </h3>
                <button
                  onClick={() => setModal({ isOpen: false })}
                  className="vr-modal-close"
                >
                  <X size={14} />
                </button>
              </div>
              <div className="vr-modal-body">
                <div className="vr-mini-stat-row">
                  <div className="vr-ms-item">
                    <UserIcon size={12} />{" "}
                    <span>{modal.data.servingDetails.waiter}</span>
                  </div>
                  <div className="vr-ms-item">
                    <Timer size={12} />{" "}
                    <span>Giờ vào: {modal.data.servingDetails.timeIn}</span>
                  </div>
                  <div className="vr-ms-item">
                    <Utensils size={12} />{" "}
                    <span>
                      Tạm tính:{" "}
                      <strong>
                        {modal.data.servingDetails.totalTemp.toLocaleString()}đ
                      </strong>
                    </span>
                  </div>
                </div>
                <div className="vr-detail-scroll-area vr-scrollbar">
                  <table className="vr-mini-data-table">
                    <thead>
                      <tr>
                        <th>Món ăn</th>
                        <th className="vr-text-center">SL</th>
                        <th className="vr-text-right">Trạng thái</th>
                      </tr>
                    </thead>
                    <tbody>
                      {modal.data.servingDetails.items.map((it, i) => (
                        <tr key={i}>
                          <td className="vr-font-bold">{it.name}</td>
                          <td className="vr-text-center">x{it.qty}</td>
                          <td
                            className={`vr-text-right ${it.status === "Đã lên món" ? "vr-text-success" : "vr-text-warning"}`}
                          >
                            {it.status}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
              <div className="vr-modal-footer">
                <button
                  onClick={() => {
                    setFormData({ ...modal.data });
                    setModal({ ...modal, type: "table_edit" });
                  }}
                  className="vr-btn-cancel-sm"
                >
                  Chỉnh sửa
                </button>
                <button
                  onClick={() => setModal({ isOpen: false })}
                  className="vr-btn-submit-sm"
                >
                  Đóng
                </button>
              </div>
            </div>
          )}

          {/* 2. MODAL THÊM / SỬA (Tầng, Khu vực, Bàn) */}
          {(modal.type.includes("add") || modal.type === "table_edit") && (
            <div className="vr-modal-content">
              <div className="vr-modal-header">
                <h3 className="vr-modal-title">
                  {modal.type === "floor_add"
                    ? "Thêm Tầng"
                    : modal.type === "area_add"
                      ? `Thêm Khu vực (${formData.floorName})`
                      : "Thiết lập Bàn"}
                </h3>
                <button
                  onClick={() => setModal({ isOpen: false })}
                  className="vr-modal-close"
                >
                  <X size={14} />
                </button>
              </div>
              <form onSubmit={handleSave} className="vr-modal-body">
                <div className="vr-form-group">
                  <label>
                    {modal.type === "floor_add"
                      ? "Tên Tầng mới"
                      : modal.type === "area_add"
                        ? "Tên Khu vực mới"
                        : "Tên / Số bàn"}
                  </label>
                  <input
                    type="text"
                    className="vr-input"
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    placeholder="Nhập tên..."
                    required
                    autoFocus
                  />
                </div>
                {modal.type.includes("table") && (
                  <div className="vr-form-group" style={{ marginTop: "10px" }}>
                    <label>Số ghế</label>
                    <input
                      type="number"
                      className="vr-input"
                      value={formData.capacity}
                      onChange={(e) =>
                        setFormData({ ...formData, capacity: e.target.value })
                      }
                    />
                  </div>
                )}
                <div className="vr-modal-footer">
                  {modal.type === "table_edit" && (
                    <button
                      type="button"
                      onClick={handleDeleteTable}
                      className="vr-btn-cancel-sm vr-text-danger"
                    >
                      Xóa bàn
                    </button>
                  )}
                  <button type="submit" className="vr-btn-submit-sm">
                    Lưu lại
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* 3. MODAL XÁC NHẬN XÓA TẦNG */}
          {modal.type === "deleteFloor" && (
            <div className="vr-modal-content vr-modal-sm">
              <div className="vr-modal-body vr-text-center">
                <AlertTriangle
                  size={32}
                  className="vr-text-danger"
                  style={{ marginBottom: 10 }}
                />
                <h3 className="vr-modal-title">Xóa {modal.data.floorName}?</h3>
                <p className="vr-text-muted" style={{ fontSize: "0.6rem" }}>
                  Hành động này sẽ xóa toàn bộ khu vực và bàn thuộc tầng này.
                </p>
              </div>
              <div
                className="vr-modal-footer"
                style={{ justifyContent: "center" }}
              >
                <button
                  onClick={() => setModal({ isOpen: false })}
                  className="vr-btn-cancel-sm"
                >
                  Hủy
                </button>
                <button
                  onClick={handleDeleteFloor}
                  className="vr-btn-solid-danger vr-btn-sm"
                >
                  Xác nhận Xóa
                </button>
              </div>
            </div>
          )}

          {/* 4. MODAL XÁC NHẬN XÓA KHU VỰC */}
          {modal.type === "deleteArea" && (
            <div className="vr-modal-content vr-modal-sm">
              <div className="vr-modal-body vr-text-center">
                <AlertTriangle
                  size={32}
                  className="vr-text-danger"
                  style={{ marginBottom: 10 }}
                />
                <h3 className="vr-modal-title">Xóa {modal.data.areaName}?</h3>
                <p className="vr-text-muted" style={{ fontSize: "0.6rem" }}>
                  Hành động này sẽ xóa toàn bộ bàn thuộc khu vực này.
                </p>
              </div>
              <div
                className="vr-modal-footer"
                style={{ justifyContent: "center" }}
              >
                <button
                  onClick={() => setModal({ isOpen: false })}
                  className="vr-btn-cancel-sm"
                >
                  Hủy
                </button>
                <button
                  onClick={handleDeleteArea}
                  className="vr-btn-solid-danger vr-btn-sm"
                >
                  Xác nhận Xóa
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
