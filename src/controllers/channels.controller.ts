import type { Request, Response } from "express";
import { findChannelById, listChannels } from "../services/channels.service.js";

export function getChannels(_req: Request, res: Response): void {
  res.json(listChannels());
}

export function getChannelById(req: Request<{ id: string }>, res: Response): void {
  const channel = findChannelById(req.params.id);

  if (channel !== undefined) {
    res.json(channel);
    return;
  }

  res.status(404).json({ error: "Canal no encontrado" });
}
