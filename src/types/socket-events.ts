import type { Channel } from "./channel.js";

export interface ServerToClientEvents {
  "channel:created": (channel: Channel) => void;
}

export interface ClientToServerEvents {}
