import type { Channel } from "./channel.js";

export interface ServerToClientEvents {
  "channel:created": (channel: Channel) => void;
}

export interface ClientToServerEvents {
  "category:subscribe": (category: unknown, reply?: (result: SubscriptionResult) => void) => void;
}

type SubscriptionResult = { ok: boolean };
