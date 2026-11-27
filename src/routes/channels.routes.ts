import { Router } from "express";
import { getChannelById, getChannels, postChannel } from "../controllers/channels.controller.js";

export const channelsRouter = Router();

channelsRouter.get("/", getChannels);
channelsRouter.get("/:id", getChannelById);
channelsRouter.post("/", postChannel);
