const categoryNames = { news: "Noticias", sports: "Deportes", entertainment: "Entretenimiento" };
const connection = document.querySelector("#connection");
const catalog = document.querySelector("#channels");
const catalogStatus = document.querySelector("#catalog-status");
const retry = document.querySelector("#retry");
const filter = document.querySelector("#filter");
const notices = document.querySelector("#notices");
const subscriptionError = document.querySelector("#subscription-error");
const form = document.querySelector("#channel-form");
const formStatus = document.querySelector("#form-status");
const formError = document.querySelector("#form-error");

let channels = new Map();
const notifiedIds = new Set();
let pendingRefresh;
let socket;

function renderChannels() {
  const rows = Array.from(channels.values(), (channel) => {
    const row = document.createElement("li");
    row.className = "channel";
    row.dataset.id = channel.id;
    const details = document.createElement("div");
    const name = document.createElement("strong");
    name.textContent = channel.name;
    const category = document.createElement("small");
    category.textContent = categoryNames[channel.category];
    details.append(name, category);
    const active = document.createElement("span");
    active.className = "badge";
    active.dataset.active = channel.isActive;
    active.textContent = channel.isActive ? "Activo" : "Inactivo";
    row.append(details, active);
    return row;
  });
  catalog.replaceChildren(...rows);
}

function rememberChannel(channel) {
  channels.set(channel.id, channel);
  pendingRefresh?.updates.set(channel.id, channel);
  renderChannels();
  if (!pendingRefresh && retry.hidden) catalogStatus.hidden = true;
}

async function refreshChannels() {
  pendingRefresh?.controller.abort();
  const refresh = { controller: new AbortController(), updates: new Map(pendingRefresh?.updates) };
  pendingRefresh = refresh;
  retry.hidden = true;
  try {
    const response = await fetch("/api/channels", { signal: refresh.controller.signal, cache: "no-store" });
    if (!response.ok) throw new Error("No se pudo consultar el listado de canales.");
    const snapshot = await response.json();
    if (pendingRefresh !== refresh) return;
    channels = new Map(snapshot.map((channel) => [channel.id, channel]));
    for (const [id, channel] of refresh.updates) channels.set(id, channel);
    renderChannels();
    catalogStatus.hidden = channels.size > 0;
    catalogStatus.textContent = "Todavía no hay canales";
  } catch {
    if (pendingRefresh !== refresh) return;
    catalogStatus.hidden = false;
    catalogStatus.textContent = "No se pudo consultar el listado de canales.";
    retry.hidden = false;
  } finally {
    if (pendingRefresh === refresh) pendingRefresh = undefined;
  }
}

function setConnection(connected, message) {
  connection.dataset.connected = connected;
  connection.textContent = message;
}

function setError(element, message = "") {
  element.textContent = message;
  element.hidden = message === "";
}

async function subscribeAndRefresh() {
  setError(subscriptionError);
  if (!socket?.connected) return;
  const selected = filter.value;
  const socketId = socket.id;
  try {
    const result = await socket.timeout(1500).emitWithAck("category:subscribe", selected);
    if (socket.id === socketId && selected === filter.value && result?.error) {
      setError(subscriptionError, result.error);
    }
  } catch {
    // Los primeros checkpoints todavía no confirman suscripciones.
  }
  if (socket.id === socketId && selected === filter.value) await refreshChannels();
}

retry.addEventListener("click", refreshChannels);
filter.addEventListener("change", subscribeAndRefresh);

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const button = form.querySelector("button");
  const input = {
    name: form.elements.name.value,
    category: form.elements.category.value,
    isActive: form.elements.active.checked,
  };
  button.disabled = true;
  setError(formError);
  formStatus.textContent = "";
  try {
    const response = await fetch("/api/channels", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    const result = await response.json();
    if (!response.ok) {
      setError(formError, result.error ?? "No se pudo registrar el canal.");
      return;
    }
    rememberChannel(result);
    form.reset();
    formStatus.textContent = "Canal registrado.";
  } catch {
    setError(formError, "No se pudo registrar el canal. Revisa la conexión.");
  } finally {
    button.disabled = false;
  }
});

const clientScript = document.createElement("script");
clientScript.src = "/socket.io/socket.io.js";
clientScript.addEventListener("error", () => {
  setConnection(false, "Actualizaciones por HTTP");
});
clientScript.addEventListener("load", () => {
  socket = window.io({ autoConnect: false });
  socket.on("connect", () => {
    setConnection(true, "Socket.IO conectado");
    void subscribeAndRefresh();
  });
  socket.on("disconnect", () => setConnection(false, "Socket.IO desconectado"));
  socket.on("connect_error", () => setConnection(false, "Socket.IO reconectando…"));
  socket.on("channel:created", (channel) => {
    if (filter.value !== "all" && filter.value !== channel.category) return;
    rememberChannel(channel);
    if (notifiedIds.has(channel.id)) return;
    notifiedIds.add(channel.id);
    notices.textContent = `Canales nuevos recibidos: ${notifiedIds.size}. Último: ${channel.name}`;
  });
  socket.connect();
});
document.head.append(clientScript);
void refreshChannels();
