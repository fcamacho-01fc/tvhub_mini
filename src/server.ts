import { createServer } from "node:http";
import { app } from "./app.js";

const httpServer = createServer(app);
// TODO WS-02-02: Adjunta Socket.IO a este servidor y registra los manejadores del módulo de sockets.

const port = Number(process.env.PORT ?? 3000);

httpServer.listen(port, "127.0.0.1", () => {
  const address = httpServer.address();
  if (address && typeof address === "object") {
    console.log(`TV Hub Mini en http://127.0.0.1:${address.port}`);
  }
});
