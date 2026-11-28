import type { Server } from "socket.io";
import { channelEvents } from "../events/channel-events.js";
import type { ClientToServerEvents, ServerToClientEvents } from "../types/socket-events.js";

export function registerChannelSockets(io: Server<ClientToServerEvents, ServerToClientEvents>): void {
  // TODO WS-04-03: Envía el alta a las suscripciones globales y a las de su categoría sin duplicarla.
  channelEvents.on("created", (channel) => io.emit("channel:created", channel));

  io.on("connection", (socket) => {
    console.log(`Socket.IO conectado: ${socket.id}`);

    // TODO WS-04-01: Recibe la suscripción y valida el valor externo antes de usarlo.
    // TODO WS-04-02: Asigna una suscripción inicial y permite cambiarla o volver a recibir todas.
    // En este punto todos los clientes reciben las altas globales.

    socket.on("disconnect", () => {
      console.log(`Socket.IO desconectado: ${socket.id}`);
    });
  });
}
