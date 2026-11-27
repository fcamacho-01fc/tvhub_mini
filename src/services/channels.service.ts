import { randomUUID } from "node:crypto";
import { channels } from "../data/channels.js";
import type { Channel, CreateChannelInput } from "../types/channel.js";

export function listChannels(): readonly Channel[] {
  return channels;
}

export function findChannelById(id: string): Channel | undefined {
  return channels.find((channel) => channel.id === id);
}

export function createChannel(input: CreateChannelInput): Channel {
  const channel: Channel = { ...input, id: randomUUID() };
  channels.push(channel);
  return channel;
}
