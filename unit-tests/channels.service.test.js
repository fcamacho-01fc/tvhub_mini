import { channels } from "../dist/data/channels.js";
import { createChannel, findChannelById, listChannels } from "../dist/services/channels.service.js";

const initialChannels = [...channels];

afterEach(() => {
  channels.splice(0, channels.length, ...initialChannels);
});

test("lista los canales iniciales", () => {
  expect(listChannels().map(({ id }) => id)).toEqual(["news-24", "sports-live", "cine-plus"]);
});

test("encuentra un canal por su ID", () => {
  expect(findChannelById("sports-live")).toMatchObject({
    id: "sports-live",
    name: "Deportes en Vivo",
    category: "sports",
    isActive: true,
  });
});

test("devuelve undefined si el ID no existe", () => {
  expect(findChannelById("inexistente")).toBeUndefined();
});

test("crea un canal con UUID y lo guarda", () => {
  const input = { name: "Cultura Mini", category: "entertainment", isActive: false };
  const channel = createChannel(input);

  expect(channel).toMatchObject(input);
  expect(channel.id).toMatch(/^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/i);
  expect(findChannelById(channel.id)).toEqual(channel);
  expect(listChannels()).toHaveLength(initialChannels.length + 1);
});
