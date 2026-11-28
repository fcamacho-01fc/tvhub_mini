import type { Request, Response } from "express";
import { createChannel, findChannelById, listChannels } from "../services/channels.service.js";
import { isChannelCategory, type CreateChannelInput } from "../types/channel.js";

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

function parseCreateChannelInput(body: unknown): CreateChannelInput | undefined {
  if (
    typeof body !== "object" ||
    body === null ||
    !("name" in body) ||
    !("category" in body) ||
    !("isActive" in body)
  ) {
    return undefined;
  }

  const { category, isActive } = body;
  const name = typeof body.name === "string" ? body.name.trim() : "";
  if (name === "" || !isChannelCategory(category) || typeof isActive !== "boolean") {
    return undefined;
  }

  return { name, category, isActive };
}

export function postChannel(req: Request, res: Response): void {
  const body: unknown = req.body;
  const input = parseCreateChannelInput(body);

  if (input === undefined) {
    res.status(400).json({
      error: "Envía un nombre, una categoría válida y un isActive booleano",
    });
    return;
  }

  // TODO WS-03-02: Publica el alta después de guardar el canal y conserva la respuesta 201.
  // El POST provisional registra el canal sin notificar a otros clientes.
  res.status(201).json(createChannel(input));
}
