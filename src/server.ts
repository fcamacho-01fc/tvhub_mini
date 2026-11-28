import { app } from "./app.js";

const port = Number(process.env.PORT ?? 3000);

const server = app.listen(port, "127.0.0.1", () => {
  const address = server.address();
  if (address && typeof address === "object") {
    console.log(`TV Hub Mini en http://127.0.0.1:${address.port}`);
  }
});
