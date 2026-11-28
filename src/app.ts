import { fileURLToPath } from "node:url";
import express, { type ErrorRequestHandler } from "express";
import { channelsRouter } from "./routes/channels.routes.js";

export const app = express();

const handleJsonError: ErrorRequestHandler = (error: unknown, _req, res, next) => {
  if (error instanceof SyntaxError && "type" in error && error.type === "entity.parse.failed") {
    res.status(400).json({ error: "JSON inválido" });
    return;
  }

  next(error);
};

app.use(express.json());
app.use("/api/channels", channelsRouter);
app.use(handleJsonError);
app.use(express.static(fileURLToPath(new URL("../public/", import.meta.url))));
