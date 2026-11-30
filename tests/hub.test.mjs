import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { createInterface } from "node:readline";
import { setTimeout as delay } from "node:timers/promises";
import test from "node:test";

const stage = Number(process.env.TV_HUB_WS_STAGE ?? 5);
const validChannel = { name: "  Cultura de prueba  ", category: "entertainment", isActive: false };
const invalidError = { error: "Envía un nombre, una categoría válida y un isActive booleano" };

async function startHub(t) {
  const child = spawn(process.execPath, ["dist/server.js"], {
    cwd: new URL("../", import.meta.url),
    env: { ...process.env, PORT: "0" },
    stdio: ["ignore", "pipe", "pipe"],
  });
  const output = [];
  const lines = createInterface({ input: child.stdout });
  lines.on("line", (line) => output.push(line));
  child.stderr.on("data", (chunk) => output.push(String(chunk)));
  t.after(async () => {
    if (child.exitCode === null && child.signalCode === null) {
      const exited = once(child, "exit");
      child.kill();
      await exited;
    }
    lines.close();
  });

  const url = await new Promise((resolve, reject) => {
    const timeout = setTimeout(() => reject(new Error(`El servidor no inició. ${output.join("\n")}`)), 5000);
    lines.on("line", (line) => {
      const match = line.match(/^TV Hub Mini en (http:\/\/127\.0\.0\.1:\d+)$/);
      if (match) {
        clearTimeout(timeout);
        resolve(match[1]);
      }
    });
    child.once("error", (error) => {
      clearTimeout(timeout);
      reject(error);
    });
    child.once("exit", (code) => {
      clearTimeout(timeout);
      reject(new Error(`El servidor terminó con código ${code}. ${output.join("\n")}`));
    });
  });
  return { url, output };
}

async function request(url, path = "/api/channels", options) {
  const response = await fetch(url + path, { ...options, signal: AbortSignal.timeout(3000) });
  return { status: response.status, body: await response.json() };
}

function post(url, body) {
  return request(url, "/api/channels", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

async function verifyInvalidPosts(url) {
  const invalidBodies = [
    { ...validChannel, name: "  " },
    { ...validChannel, category: "music" },
    { ...validChannel, isActive: "false" },
  ];
  for (const body of invalidBodies) {
    assert.deepEqual(await post(url, body), { status: 400, body: invalidError });
  }
  assert.deepEqual(await post(url, '{"name":'), {
    status: 400,
    body: { error: "JSON inválido" },
  });
}

test("REST y recursos de la vista desde el servidor compilado", async (t) => {
  const { url } = await startHub(t);
  for (const [path, marker] of [["/", "TV Hub Mini"], ["/styles.css", ".dashboard"], ["/app.js", "channel:created"]]) {
    const response = await fetch(url + path, { signal: AbortSignal.timeout(3000) });
    assert.equal(response.status, 200, path);
    assert.ok((await response.text()).includes(marker), path);
  }
  const client = await fetch(url + "/socket.io/socket.io.js", { signal: AbortSignal.timeout(3000) });
  assert.equal(client.status, stage >= 2 ? 200 : 404);
  await client.arrayBuffer();

  const initial = await request(url);
  assert.equal(initial.status, 200);
  assert.deepEqual(initial.body.map(({ id }) => id), ["news-24", "sports-live", "cine-plus"]);
  assert.deepEqual(await request(url, "/api/channels/news-24"), {
    status: 200,
    body: { id: "news-24", name: "Noticias 24", category: "news", isActive: true },
  });
  assert.deepEqual(await request(url, "/api/channels/inexistente"), {
    status: 404,
    body: { error: "Canal no encontrado" },
  });

  const created = await post(url, validChannel);
  assert.equal(created.status, 201);
  assert.match(created.body.id, /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/);
  assert.deepEqual(created.body, { ...validChannel, name: "Cultura de prueba", id: created.body.id });
  assert.deepEqual(await request(url, "/api/channels/" + created.body.id), { status: 200, body: created.body });

  await verifyInvalidPosts(url);
  assert.deepEqual(await request(url), { status: 200, body: [...initial.body, created.body] });
});

async function makeClient(t, url) {
  const { io } = await import("socket.io-client");
  const client = io(url, { autoConnect: false, forceNew: true, reconnection: false, timeout: 2000 });
  const received = [];
  client.on("channel:created", (channel) => received.push(channel));
  t.after(() => client.disconnect());
  await connect(client);
  return { client, received };
}

async function connect(client) {
  const connected = once(client, "connect", { signal: AbortSignal.timeout(3000) });
  client.connect();
  await connected;
  assert.equal(client.connected, true);
}

function subscribe(client, category) {
  return client.timeout(2000).emitWithAck("category:subscribe", category);
}

async function assertSubscription(client, category) {
  assert.deepEqual(await subscribe(client, category), stage >= 5 ? { ok: true, category } : { ok: true });
}

async function expectChannel(client) {
  const [channel] = await once(client, "channel:created", { signal: AbortSignal.timeout(3000) });
  return channel;
}

async function waitUntil(predicate) {
  for (let count = 0; count < 100; count++) {
    if (predicate()) return;
    await delay(20);
  }
  assert.fail("No se observó el estado esperado");
}

test("Socket.IO conecta y los eventos cumplen el contrato del checkpoint", { skip: stage < 2 }, async (t) => {
  const { url, output } = await startHub(t);
  const first = await makeClient(t, url);
  const second = await makeClient(t, url);
  const expected = stage >= 3 ? [expectChannel(first.client), expectChannel(second.client)] : [];
  const [created, delivered] = await Promise.all([post(url, validChannel), Promise.all(expected)]);
  assert.equal(created.status, 201);
  if (stage >= 3) {
    assert.deepEqual(delivered, [created.body, created.body]);
  }
  await verifyInvalidPosts(url);
  await delay(150);
  assert.deepEqual(first.received, stage >= 3 ? [created.body] : []);
  assert.deepEqual(second.received, stage >= 3 ? [created.body] : []);

  const firstId = first.client.id;
  first.client.disconnect();
  await waitUntil(() => output.some((line) => line.includes("Socket.IO desconectado") && line.includes(firstId)));
  if (stage >= 5) assert.ok(output.some((line) => line.includes("client namespace disconnect")));
});

test("Rooms filtran, cambian, cancelan y emiten una vez por socket", { skip: stage < 4 }, async (t) => {
  const { url } = await startHub(t);
  const global = await makeClient(t, url);
  const news = await makeClient(t, url);
  const sports = await makeClient(t, url);
  await assertSubscription(news.client, "news");
  await assertSubscription(sports.client, "sports");
  for (const invalid of ["music", "category:sports", { category: "sports" }, null]) {
    const result = await subscribe(news.client, invalid);
    assert.deepEqual(result, stage >= 5
      ? { ok: false, error: "Categoría inválida. Elige todas o una categoría disponible." }
      : { ok: false });
  }

  const sportsPost = await post(url, { ...validChannel, category: "sports" });
  assert.equal(sportsPost.status, 201);
  await assertSubscription(news.client, "news");
  await assertSubscription(sports.client, "news");
  const newsPost = await post(url, { ...validChannel, category: "news" });
  assert.equal(newsPost.status, 201);
  await assertSubscription(news.client, "all");
  const entertainmentPost = await post(url, validChannel);
  assert.equal(entertainmentPost.status, 201);
  await Promise.all([
    subscribe(global.client, "all"),
    subscribe(news.client, "all"),
    subscribe(sports.client, "news"),
  ]);

  assert.deepEqual(global.received, [sportsPost.body, newsPost.body, entertainmentPost.body]);
  assert.deepEqual(news.received, [newsPost.body, entertainmentPost.body]);
  assert.deepEqual(sports.received, [sportsPost.body, newsPost.body]);
});

test("La reconexión restaura la suscripción y recupera altas por GET", { skip: stage < 5 }, async (t) => {
  const { url } = await startHub(t);
  const { client, received } = await makeClient(t, url);
  await assertSubscription(client, "sports");
  const oldId = client.id;
  client.disconnect();

  const missed = await post(url, { ...validChannel, category: "sports" });
  assert.equal(missed.status, 201);
  await connect(client);
  assert.notEqual(client.id, oldId);
  await assertSubscription(client, "sports");
  const snapshot = await request(url);
  assert.equal(snapshot.status, 200);
  assert.ok(snapshot.body.some(({ id }) => id === missed.body.id));
  assert.deepEqual(received, []);

  const live = await post(url, { ...validChannel, category: "sports" });
  assert.equal(live.status, 201);
  assert.equal((await post(url, { ...validChannel, category: "news" })).status, 201);
  await subscribe(client, "sports");
  assert.deepEqual(received, [live.body]);
  await verifyInvalidPosts(url);
  await subscribe(client, "sports");
  assert.deepEqual(received, [live.body]);
});
