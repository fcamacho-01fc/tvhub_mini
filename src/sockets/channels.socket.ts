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
        // TODO WS-05-02: Devuelve una confirmación que explique por qué se rechazó la categoría.
        acknowledge?.({ ok: false });
        return;
      }

      const nextRoom = `category:${category}`;
      if (nextRoom !== room) {
        socket.leave(room);
        socket.join(nextRoom);
        room = nextRoom;
      }
      // TODO WS-05-03: Confirma la categoría aplicada y comprueba que un cliente pueda
      // volver a suscribirse y recuperar por HTTP los canales creados durante la desconexión.
      acknowledge?.({ ok: true });
    });

    // TODO WS-05-01: Registra el motivo de desconexión junto con el identificador.
    socket.on("disconnect", () => {
      console.log(`Socket.IO desconectado: ${socket.id}`);
    });
  });
}
