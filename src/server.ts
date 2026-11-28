import { app } from "./app.js";

const port = Number(process.env.PORT ?? 3000);

// TODO WS-01-01: Prepara un servidor HTTP compartible con la app de Express.
// Conserva el host, el puerto y el mensaje de arranque. Mientras tanto, arranca con Express.
const server = app.listen(port, "127.0.0.1", () => {
  const address = server.address();
  if (address && typeof address === "object") {
    console.log(`TV Hub Mini en http://127.0.0.1:${address.port}`);
  }
});
