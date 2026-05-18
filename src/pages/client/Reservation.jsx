import React, { useState } from "react";
import { API_URL } from "../../config/api";
import "./Reservation.css";

export default function Reservation() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [guestCount, setGuestCount] = useState(2);
  const [note, setNote] = useState("");
  const [availableTables, setAvailableTables] = useState([]);
  const [selectedTableId, setSelectedTableId] = useState(null);
  const [statusMessage, setStatusMessage] = useState("");
  const [error, setError] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [isBooking, setIsBooking] = useState(false);
  const [done, setDone] = useState(false);

  const reservationTimeString = date && time ? `${date}T${time}:00` : "";

  const handleFindTables = async () => {
    if (!date || !time) {
      setError("Vui lòng chọn ngày và giờ.");
      return;
    }
    setError("");
    setStatusMessage("");
    setIsSearching(true);
    try {
      const res = await fetch(
        `${API_URL}/reservations/available?reservationTime=${encodeURIComponent(reservationTimeString)}&guestCount=${guestCount}`,
      );
      if (!res.ok) throw new Error("Không thể tìm bàn trống.");
      const data = await res.json();
      setAvailableTables(data || []);
      setSelectedTableId(data?.[0]?.tableId ?? null);
      setStatusMessage(
        data?.length > 0
          ? `Tìm thấy ${data.length} bàn khả dụng — hãy chọn bàn bên dưới.`
          : "Không tìm thấy bàn phù hợp. Vui lòng chọn khung giờ khác.",
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSearching(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !phone || !date || !time || !selectedTableId) {
      setError("Vui lòng điền đầy đủ thông tin và chọn bàn.");
      return;
    }
    setError("");
    setStatusMessage("");
    setIsBooking(true);
    try {
      const res = await fetch(`${API_URL}/reservations`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerId: null,
          tableId: selectedTableId,
          reservationTime: reservationTimeString,
          guestCount: Number(guestCount),
          status: "Chờ xác nhận",
        }),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => null);
        throw new Error(d?.message || "Đặt bàn thất bại.");
      }
      const body = await res.json();
      setStatusMessage(body?.message || "Đặt bàn thành công!");
      setDone(true);
      setAvailableTables([]);
      setSelectedTableId(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsBooking(false);
    }
  };

  const selectedTable = availableTables.find(
    (t) => t.tableId === selectedTableId,
  );

  if (done)
    return (
      <div className="res-page animate-fade-up">
        <div
          className="container"
          style={{ textAlign: "center", padding: "80px 0" }}
        >
          <div style={{ fontSize: 72, marginBottom: 20 }}>🎉</div>
          <h2 className="section-title" style={{ marginBottom: 16 }}>
            Đặt Bàn <span>Thành Công!</span>
          </h2>
          <p
            style={{
              color: "var(--text-muted)",
              fontSize: 16,
              marginBottom: 32,
            }}
          >
            Chúng tôi đã nhận yêu cầu. Nhân viên sẽ liên hệ xác nhận qua số{" "}
            <strong style={{ color: "var(--gold)" }}>{phone}</strong> trong vòng
            30 phút.
          </p>
          <button
            className="btn-gold"
            onClick={() => {
              setDone(false);
              setName("");
              setPhone("");
              setDate("");
              setTime("");
            }}
          >
            Đặt Thêm Bàn Khác
          </button>
        </div>
      </div>
    );

  return (
    <div className="res-page animate-fade-up">
      {/* HERO */}
      <div className="res-hero">
        <div className="container">
          <div className="section-label">Đặt Chỗ</div>
          <h1 className="section-title">
            Đặt Bàn <span>Trực Tuyến</span>
          </h1>
          <p
            style={{ color: "var(--text-muted)", marginTop: 12, fontSize: 15 }}
          >
            Đặt bàn trước để giữ chỗ và nhận ưu đãi giảm 20% cho hoá đơn
          </p>
        </div>
      </div>

      <div className="container">
        <form onSubmit={handleSubmit}>
          <div className="res-layout">
            {/* LEFT FORM */}
            <div className="res-form-card">
              {/* STEP 1 */}
              <div className="res-step">
                <span className="res-step-num">1</span> Thông Tin Khách Hàng
              </div>
              <div className="res-grid-2">
                <div className="form-group">
                  <label className="form-label">Họ và tên *</label>
                  <input
                    className="form-input"
                    placeholder="Nguyễn Văn A"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Số điện thoại *</label>
                  <input
                    className="form-input"
                    type="tel"
                    placeholder="0901234567"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>
              </div>

              {/* STEP 2 */}
              <div className="res-step">
                <span className="res-step-num">2</span> Chi Tiết Đặt Bàn
              </div>
              <div className="res-grid-3">
                <div className="form-group">
                  <label className="form-label">Ngày đến *</label>
                  <input
                    className="form-input"
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Giờ đến *</label>
                  <input
                    className="form-input"
                    type="time"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Số khách *</label>
                  <input
                    className="form-input"
                    type="number"
                    min={1}
                    value={guestCount}
                    onChange={(e) => setGuestCount(Number(e.target.value))}
                  />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Ghi chú đặc biệt</label>
                <textarea
                  className="form-input"
                  rows={3}
                  placeholder="Ví dụ: ghế cao cho bé, trang trí sinh nhật..."
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  style={{ resize: "none" }}
                />
              </div>

              <button
                type="button"
                className="res-btn-find"
                onClick={handleFindTables}
                disabled={isSearching}
              >
                {isSearching ? "⏳ Đang tìm bàn..." : "🔍 Tìm Bàn Khả Dụng"}
              </button>

              {error && <div className="res-error">⚠️ {error}</div>}
              {statusMessage && (
                <div className="res-success">✓ {statusMessage}</div>
              )}

              {/* STEP 3 — Bàn */}
              {availableTables.length > 0 && (
                <>
                  <div className="res-step">
                    <span className="res-step-num">3</span> Chọn Bàn
                  </div>
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: 10,
                    }}
                  >
                    {availableTables.map((t) => (
                      <div
                        key={t.tableId}
                        className={`res-table-item ${selectedTableId === t.tableId ? "selected" : ""}`}
                        onClick={() => setSelectedTableId(t.tableId)}
                      >
                        <div>
                          <div className="res-table-name">
                            {t.tableName || `Bàn ${t.tableId}`}
                          </div>
                          <div className="res-table-cap">
                            Sức chứa: {t.capacity || "N/A"} khách
                          </div>
                        </div>
                        {selectedTableId === t.tableId && (
                          <div className="res-table-check">✓</div>
                        )}
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* RIGHT SIDEBAR */}
            <div className="res-sidebar">
              <div className="res-sidebar-header">
                <span>Tóm Tắt Đặt Bàn</span>
                <span style={{ fontSize: 20 }}>🗓️</span>
              </div>
              {availableTables.length === 0 ? (
                <div className="res-table-empty">
                  Nhập thông tin và nhấn
                  <br />
                  <strong style={{ color: "var(--gold)" }}>
                    Tìm Bàn Khả Dụng
                  </strong>
                  <br />
                  để xem danh sách bàn trống
                </div>
              ) : (
                <div className="res-table-list">
                  {availableTables.map((t) => (
                    <div
                      key={t.tableId}
                      className={`res-table-item ${selectedTableId === t.tableId ? "selected" : ""}`}
                      onClick={() => setSelectedTableId(t.tableId)}
                    >
                      <div>
                        <div className="res-table-name">
                          {t.tableName || `Bàn ${t.tableId}`}
                        </div>
                        <div className="res-table-cap">
                          Sức chứa: {t.capacity || "N/A"} khách
                        </div>
                      </div>
                      {selectedTableId === t.tableId && (
                        <div className="res-table-check">✓</div>
                      )}
                    </div>
                  ))}
                </div>
              )}
              <div className="res-summary">
                <div className="res-summary-row">
                  <span>Bàn đã chọn</span>
                  <strong>
                    {selectedTable
                      ? selectedTable.tableName ||
                        `Bàn ${selectedTable.tableId}`
                      : "—"}
                  </strong>
                </div>
                <div className="res-summary-row">
                  <span>Số khách</span>
                  <strong>{guestCount} người</strong>
                </div>
                {date && time && (
                  <div className="res-summary-row">
                    <span>Thời gian</span>
                    <strong>
                      {time} — {date}
                    </strong>
                  </div>
                )}
                <button
                  type="submit"
                  className="res-btn-submit"
                  disabled={isBooking || !selectedTableId}
                >
                  {isBooking ? "⏳ Đang gửi..." : "✓ Xác Nhận Đặt Bàn"}
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
