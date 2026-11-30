import type { Server } from "socket.io";
import { channelEvents } from "../events/channel-events.js";
import type { ClientToServerEvents, ServerToClientEvents } from "../types/socket-events.js";
import { isChannelCategory } from "../types/channel.js";

const allCategoriesRoom = "category:all";

export function registerChannelSockets(io: Server<ClientToServerEvents, ServerToClientEvents>): void {
  channelEvents.on("created", (channel) => {
    io.to(allCategoriesRoom).to(`category:${channel.category}`).emit("channel:created", channel);
  });

  io.on("connection", (socket) => {
    console.log(`Socket.IO conectado: ${socket.id}`);
    let room = allCategoriesRoom;
    socket.join(room);

    socket.on("category:subscribe", (category, reply) => {
      const acknowledge = typeof reply === "function" ? reply : undefined;
      if (category !== "all" && !isChannelCategory(category)) {
        acknowledge?.({ ok: false, error: "Categoría inválida. Elige todas o una categoría disponible." });
        return;
      }

      const nextRoom = `category:${category}`;
      if (nextRoom !== room) {
        socket.leave(room);
        socket.join(nextRoom);
        room = nextRoom;
      }
      acknowledge?.({ ok: true, category });
    });

    socket.on("disconnect", (reason) => {
      console.log(`Socket.IO desconectado: ${socket.id} (${reason})`);
    });
  });
}
