import { io } from "socket.io-client";
import { SOCKET_URL } from "../config/api";

// Trỏ tới port 8081 mà chúng ta đã cấu hình trong Spring Boot
const URL = SOCKET_URL;

export const socket = io(URL, {
  autoConnect: false, // Để ta tự kiểm soát lúc nào thì connect (thường là ở Layout)
});
