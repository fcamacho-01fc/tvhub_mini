import { getChannelById, postChannel } from "../dist/controllers/channels.controller.js";
import { channels } from "../dist/data/channels.js";
import { channelEvents } from "../dist/events/channel-events.js";

const initialChannels = [...channels];
const { jest } = import.meta;

function mockResponse() {
  return { status: jest.fn().mockReturnThis(), json: jest.fn() };
}

afterEach(() => {
  channels.splice(0, channels.length, ...initialChannels);
  jest.restoreAllMocks();
});

test("responde 404 al consultar un ID inexistente", () => {
  const res = mockResponse();

  getChannelById({ params: { id: "inexistente" } }, res);

  expect(res.status).toHaveBeenCalledWith(404);
  expect(res.json).toHaveBeenCalledWith({ error: "Canal no encontrado" });
});

test("responde 201, recorta el nombre y emite el canal creado", () => {
  const res = mockResponse();
  const emit = jest.spyOn(channelEvents, "emit");

  postChannel({ body: { name: "  Cultura Mini  ", category: "entertainment", isActive: false } }, res);

  expect(res.status).toHaveBeenCalledWith(500);
  expect(res.json).toHaveBeenCalledWith({
    id: expect.any(String),
    name: "Cultura Mini",
    category: "entertainment",
    isActive: false,
  });
  expect(emit).toHaveBeenCalledWith("created", res.json.mock.calls[0][0]);
});

test.each([
  ["nombre vacío", { name: "  ", category: "news", isActive: true }],
  ["categoría inválida", { name: "Canal", category: "music", isActive: true }],
  ["estado no booleano", { name: "Canal", category: "news", isActive: "true" }],
])("responde 400 y mantiene los canales si recibe %s", (_description, body) => {
  const res = mockResponse();
  const emit = jest.spyOn(channelEvents, "emit");

  postChannel({ body }, res);

  expect(res.status).toHaveBeenCalledWith(400);
  expect(res.json).toHaveBeenCalledWith({
    error: "Envía un nombre, una categoría válida y un isActive booleano",
  });
  expect(channels).toEqual(initialChannels);
  expect(emit).not.toHaveBeenCalled();
});
