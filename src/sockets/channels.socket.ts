import type { Server } from "socket.io";
import type { ClientToServerEvents, ServerToClientEvents } from "../types/socket-events.js";

export function registerChannelSockets(_io: Server<ClientToServerEvents, ServerToClientEvents>): void {
  // TODO WS-02-03: Registra la conexión y una desconexión básica para cada cliente.
  // Este módulo todavía no registra manejadores. Comprueba el indicador de la vista al completarlos.
}
