import { createServer } from "node:http";
import { app } from "./app.js";

const httpServer = createServer(app);
const port = Number(process.env.PORT ?? 3000);

httpServer.listen(port, "127.0.0.1", () => {
  const address = httpServer.address();
  if (address && typeof address === "object") {
    console.log(`TV Hub Mini en http://127.0.0.1:${address.port}`);
  }
});
