import { isChannelCategory, type Channel } from "./types/channel.js";

function describeChannel(channel: Channel): string {
  const state = channel.isActive ? "activo" : "inactivo";
  return `${channel.name} (${channel.category}) está ${state}`;
}

const channel: Channel = {
  id: "news-24",
  name: "Noticias 24",
  category: "news",
  isActive: false,
};

console.log(describeChannel(channel));

const candidate: unknown = process.argv[2];
if (isChannelCategory(candidate)) {
  console.log(`Categoría válida: ${candidate.toUpperCase()}`);
} else {
  console.log("Categoría no reconocida");
}
