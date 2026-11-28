import type { Server } from "socket.io";
import type { ClientToServerEvents, ServerToClientEvents } from "../types/socket-events.js";

export function registerChannelSockets(io: Server<ClientToServerEvents, ServerToClientEvents>): void {
  io.on("connection", (socket) => {
    console.log(`Socket.IO conectado: ${socket.id}`);

    socket.on("disconnect", () => {
      console.log(`Socket.IO desconectado: ${socket.id}`);
    });
  });
}
