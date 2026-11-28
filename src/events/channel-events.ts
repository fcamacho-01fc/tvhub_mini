import { EventEmitter } from "node:events";
import type { Channel } from "../types/channel.js";

export const channelEvents = new EventEmitter<{ created: [channel: Channel] }>();
