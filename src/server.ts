import { createServer } from "node:http";
import { Server } from "socket.io";
import { app } from "./app.js";
import { registerChannelSockets } from "./sockets/channels.socket.js";
import type { ClientToServerEvents, ServerToClientEvents } from "./types/socket-events.js";

const httpServer = createServer(app);
const io = new Server<ClientToServerEvents, ServerToClientEvents>(httpServer);
registerChannelSockets(io);

const port = Number(process.env.PORT ?? 3000);

httpServer.listen(port, "127.0.0.1", () => {
  const address = httpServer.address();
  if (address && typeof address === "object") {
    console.log(`TV Hub Mini en http://127.0.0.1:${address.port}`);
  }
});
