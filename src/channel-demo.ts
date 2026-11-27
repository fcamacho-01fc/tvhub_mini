import { findChannelById, listChannels } from "./services/channels.service.js";

console.log(listChannels());

const id = process.argv[2] ?? "news-24";
const channel = findChannelById(id);
console.log(channel?.name ?? "Canal no encontrado");
