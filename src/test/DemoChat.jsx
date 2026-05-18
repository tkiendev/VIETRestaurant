import React, { useState, useEffect } from "react";
import { socket } from "./socket";

export default function DemoChat() {
  const [messages, setMessages] = useState([]);
  const [inputVal, setInputVal] = useState("");
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    // 1. Bật kết nối
    socket.connect();

    socket.on("connect", () => {
      setIsConnected(true);
      console.log("Đã kết nối với backend Java!");
    });

    socket.on("disconnect", () => {
      setIsConnected(false);
    });

    // 2. Lắng nghe sự kiện "receive_message" từ Java
    socket.on("receive_message", (data) => {
      // Đắp tin nhắn mới vào state hiện tại
      setMessages((prev) => [...prev, data]);
    });

    // Cleanup khi rời khỏi component
    return () => {
      socket.off("connect");
      socket.off("disconnect");
      socket.off("receive_message");
      socket.disconnect();
    };
  }, []);

  const handleSendMessage = () => {
    if (inputVal.trim() === "") return;

    // 3. Emit sự kiện "send_message" đẩy lên Java
    socket.emit("send_message", inputVal);
    setInputVal("");
  };

  return (
    <div style={{ padding: "20px", maxWidth: "400px", margin: "0 auto" }}>
      <h2>Test React + Java Socket.IO</h2>
      <p>Trạng thái: {isConnected ? "🟢 Đã kết nối" : "🔴 Mất kết nối"}</p>

      <div
        style={{
          border: "1px solid #ccc",
          height: "300px",
          overflowY: "auto",
          padding: "10px",
          marginBottom: "10px",
        }}
      >
        {messages.length === 0 ? (
          <p style={{ color: "#888" }}>Chưa có tin nhắn...</p>
        ) : (
          messages.map((msg, idx) => (
            <div
              key={idx}
              style={{ padding: "5px", borderBottom: "1px solid #eee" }}
            >
              <strong>Khách:</strong> {msg}
            </div>
          ))
        )}
      </div>

      <div style={{ display: "flex", gap: "5px" }}>
        <input
          type="text"
          value={inputVal}
          onChange={(e) => setInputVal(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
          placeholder="Nhập tin nhắn..."
          style={{ flex: 1, padding: "8px" }}
        />
        <button onClick={handleSendMessage} style={{ padding: "8px 15px" }}>
          Gửi
        </button>
      </div>
    </div>
  );
}
