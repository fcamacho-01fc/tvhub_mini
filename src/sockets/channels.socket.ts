import type { Server } from "socket.io";
import { channelEvents } from "../events/channel-events.js";
import type { ClientToServerEvents, ServerToClientEvents } from "../types/socket-events.js";

export function registerChannelSockets(io: Server<ClientToServerEvents, ServerToClientEvents>): void {
  channelEvents.on("created", (channel) => io.emit("channel:created", channel));

  io.on("connection", (socket) => {
    console.log(`Socket.IO conectado: ${socket.id}`);

    socket.on("disconnect", () => {
      console.log(`Socket.IO desconectado: ${socket.id}`);
    });
  });
}
