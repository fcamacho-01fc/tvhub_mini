import express from "express";
import { channelsRouter } from "./routes/channels.routes.js";

export const app = express();

app.use("/api/channels", channelsRouter);
