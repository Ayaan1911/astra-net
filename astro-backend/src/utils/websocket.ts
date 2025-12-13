import { Server } from "socket.io";

let io: Server | null = null;

/**
 * Initialize the WebSocket server
 */
export function initWebSocket(httpServer: any) {
  io = new Server(httpServer, {
    cors: {
      origin: "*", // allow frontend
    },
  });

  console.log("🟢 WebSocket server initialized");

  io.on("connection", (socket) => {
    console.log("🔌 Client connected:", socket.id);

    socket.on("disconnect", () => {
      console.log("❌ Client disconnected:", socket.id);
    });
  });

  // Start periodic broadcast
  startAutoAlertBroadcast();
}

/**
 * Send a manual alert to all clients
 */
export function broadcastAlert(data: any) {
  if (!io) return;
  io.emit("alert", data);
}

/**
 * Automatic alert every 10 seconds (demo)
 */
function startAutoAlertBroadcast() {
  if (!io) return;

  setInterval(() => {
    io!.emit("alert", {
      message: "⚠️ Critical satellite conjunction detected!",
      timestamp: new Date(),
    });
  }, 10000);
}

export default {
  initWebSocket,
  broadcastAlert,
};
