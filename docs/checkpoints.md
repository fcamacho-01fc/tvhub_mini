# Guía de grabación

Usa Node.js 24 LTS y arranca cada toma desde el tag inicial. El primer tag contiene el ejemplo JavaScript ejecutable. Cada cierre desde TS-01 hasta TS-05 comparte commit con el inicio del siguiente video.

```sh
git switch -c grabacion-ts-01 ts-01-start
npm ci
git diff ts-01-start ts-01-end
```

Cambia el número de video al crear otra rama. El diff muestra qué cambios se harán durante la toma. Para ensayar solo la demostración del error, crea una rama desde el tag final, por ejemplo `git switch -c ensayo-ts-01 ts-01-end`. Antes de cambiar de rama, guarda los cambios de la toma o restaura los errores temporales. Tras un cambio de checkpoint, ejecuta `npm ci` y, desde TS-03, compila antes de usar `npm start`. Detén cualquier servidor activo antes de cambiar de etapa.

## Matriz

| Video | Duración | Estados Git | Archivos a mostrar | Conceptos y demostración |
|---|---:|---|---|---|
| TS-01 · JavaScript vs. TypeScript | 8 min | `ts-01-start` → `ts-01-end` | `examples/javascript/channels.js`, `src/channel-demo.ts` | Inferencia y anotaciones. JavaScript acepta la cadena `"false"` y TypeScript señala el argumento. |
| TS-02 · Tipos, interfaces, uniones y narrowing | 8 min | `ts-02-start` → `ts-02-end` | `src/types/channel.ts`, `src/channel-demo.ts` | Modelar `Channel`, limitar `category` y estrechar un `unknown` con una guarda. |
| TS-03 · Configuración y compilación | 9 min | `ts-03-start` → `ts-03-end` | `tsconfig.json`, `package.json`, `src/channel-demo.ts` | `strict`, ESM, `NodeNext` y emisión. Quitar la extensión de un import y recuperar la compilación. |
| TS-04 · Datos y servicios | 8 min | `ts-04-start` → `ts-04-end` | `src/data/channels.ts`, `src/services/channels.service.ts`, `src/types/channel.ts`, `src/channel-demo.ts` | Arreglo tipado, datos de creación y búsqueda que puede devolver `undefined`. |
| TS-05 · Rutas y controladores Express | 9 min | `ts-05-start` → `ts-05-end` | `src/routes/`, `src/controllers/`, `src/app.ts`, `src/server.ts` | `Router`, parámetros y respuestas JSON. Provocar un doble envío y corregir el flujo del controlador. |
| TS-06 · Validación en tiempo de ejecución | 10 min | `ts-06-start` → `ts-06-end` | `src/app.ts`, controlador, rutas y colección Postman | `express.json()`, `unknown` y validación. Mostrar el efecto de una aserción sobre JSON externo y comprobar los casos `201` y `400`. |

## TS-01 · Del JavaScript a TypeScript

1. Desde el estado inicial, ejecuta `npm run demo:js` y `npm run demo:js -- --broken`. La primera ejecución imprime «inactivo». La segunda imprime «activo» porque la cadena `"false"` es verdadera al evaluarla como condición.
2. Escribe `src/channel-demo.ts` con los parámetros `name: string` e `isActive: boolean`. Cambia temporalmente `false` por `"false"` en la llamada y ejecuta:

   ```sh
   npx tsc --strict --noEmit --target ES2022 --module NodeNext src/channel-demo.ts
   ```

3. Muestra `TS2345`, restaura el booleano, repite el comando y ejecuta `npx tsx src/channel-demo.ts`. El resultado vuelve a ser «inactivo».

## TS-02 · Modelar un canal

1. Abre el ejemplo del cierre anterior. Define `Channel` y la unión `ChannelCategory` en `src/types/channel.ts`, y cambia la demo para recibir un canal completo.
2. Cambia `category: "news"` por `category: "music"` en `src/channel-demo.ts`. Usa el mismo comando de `tsc` de TS-01 para mostrar `TS2322`. Restaura `"news"`.
3. Agrega la guarda `isChannelCategory` y llama `toUpperCase()` dentro de la rama donde la guarda confirmó el tipo. Con `npx tsx src/channel-demo.ts sports` verás «Categoría válida: SPORTS». Con `npx tsx src/channel-demo.ts music` verás «Categoría no reconocida». Repite la verificación con `tsc`.

## TS-03 · Hacer explícita la configuración

1. Parte de la comprobación por CLI de TS-02. Crea `tsconfig.json` y conecta los scripts npm.
2. Quita `.js` de `"./types/channel.js"` en `src/channel-demo.ts`. `npm run typecheck` muestra `TS2835`. Al fallar el import también se pierde el narrowing y aparece un segundo diagnóstico.
3. Restaura `.js` y ejecuta los comandos de cierre. Abre `dist/channel-demo.js` para ver el JavaScript emitido.

   ```sh
   npm run typecheck
   npm run build
   npm start -- sports
   ```

## TS-04 · Pasar de la demo a un servicio

1. Abre la demo compilable de TS-03. Mueve los datos de ejemplo a `src/data/channels.ts` y agrega las operaciones de listado, búsqueda y creación al servicio. Actualiza la demo para consultar por ID.
2. Cambia `channel?.name ?? "Canal no encontrado"` por `channel.name` en `src/channel-demo.ts`. Ejecuta `npm run typecheck` para mostrar `TS18048` y restaura la expresión original.
3. Ejecuta ambos casos. Primero verás los datos y «Noticias 24». Después, los datos y «Canal no encontrado».

   ```sh
   npm run typecheck
   npm run build
   npm start -- news-24
   npm start -- inexistente
   ```

## TS-05 · Exponer los GET

1. Parte del servicio de TS-04. Conecta el router y los controladores a la app, abre el puerto desde `server.ts` y actualiza los scripts `dev` y `start`.
2. Ejecuta `npm run typecheck`, `npm run build` y `npm start`. Desde Postman, haz GET a `http://127.0.0.1:3000/api/channels` y a los sufijos `/news-24` y `/inexistente`. Espera `200`, `200` y `404`.
3. Detén la instancia compilada e inicia `npm run dev`. Comenta el `return;` que sigue a `res.json(channel);` en el controlador. Al pedir `/api/channels/news-24`, Postman recibe `200` y la terminal muestra `ERR_HTTP_HEADERS_SENT` por el intento de enviar otro estado. Restaura el `return;` y repite las tres solicitudes.

## TS-06 · Validar antes de crear

1. Parte de la API de lectura. Agrega el parser de JSON, el POST y el controlador. En `postChannel`, cambia temporalmente `const input = parseCreateChannelInput(body);` por `const input = body as CreateChannelInput;`.
2. Ejecuta `npm run typecheck` y observa que pasa. Arranca con `npm run dev` y envía `{"name":"Cultura Mini","category":"entertainment","isActive":"false"}` como JSON a `POST /api/channels`. La API devuelve `201` y almacena la cadena tal como llegó. Consulta el ID devuelto para mostrarlo.
3. Restaura la llamada a `parseCreateChannelInput` y reinicia el servidor para limpiar el dato de la demostración. Repite la petición. Ahora devuelve `400`. Envía `isActive: false` como booleano para obtener `201`. Envía deliberadamente `{"name":` como cuerpo raw JSON para obtener el `400` de JSON malformado.
4. Detén el servidor de desarrollo. Ejecuta `npm run typecheck`, `npm run build` y `npm start`. Importa la [colección Postman](../postman/tv-hub-mini.postman_collection.json) y ejecútala de principio a fin sobre el servidor compilado.
