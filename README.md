# TV Hub Mini

API educativa de canales de televisión para la materia Tecnologías de Desarrollo en el Servidor. El proyecto usa Node.js, Express y TypeScript estricto. Los canales se guardan en un arreglo que vuelve a su estado inicial cada vez que se reinicia el proceso.

## Instalación y ejecución

Usa Node.js 24 LTS con npm y Git.

```sh
npm ci
npm run dev
```

La API escucha en `http://127.0.0.1:3000`. Puedes configurar el puerto con la variable de entorno `PORT`. En PowerShell, por ejemplo, ejecuta `$env:PORT = '3001'` antes de iniciar el servidor.

Para verificar y ejecutar la versión compilada, detén el servidor de desarrollo y ejecuta:

```sh
npm run typecheck
npm run build
npm start
```

| Comando | Resultado |
|---|---|
| `npm run dev` | Ejecuta TypeScript con recarga mediante `tsx watch`. |
| `npm run typecheck` | Ejecuta `tsc --noEmit` para verificar tipos. |
| `npm run build` | Compila `src/` a `dist/` con `tsc`. |
| `npm test` | Compila el proyecto y ejecuta las pruebas unitarias de `unit-tests/` con Jest. |
| `npm start` | Ejecuta `dist/server.js` con Node. |
| `npm run demo:js` | Ejecuta el ejemplo local de comparación en JavaScript. |

## API

| Método y ruta | Respuesta |
|---|---|
| `GET /api/channels` | `200` con un arreglo de canales. IDs iniciales: `news-24`, `sports-live` y `cine-plus`. |
| `GET /api/channels/:id` | `200` con el canal o `404` con un objeto `{ "error": "Canal no encontrado" }`. |
| `POST /api/channels` | `201` con el canal y su UUID. Los datos inválidos o el JSON malformado devuelven `400` con un campo `error`. |

Envía el cuerpo del POST con `Content-Type: application/json`:

```json
{
  "name": "Cultura Mini",
  "category": "entertainment",
  "isActive": false
}
```

`name` debe contener texto después de quitar los espacios de los extremos. Los valores de `category` son `news`, `sports` y `entertainment`. `isActive` acepta los booleanos `true` y `false`. El servidor genera `id` al crear el canal.

## Postman

Si tienes la colección local `postman/tv-hub-mini.postman_collection.json`, puedes probar la API con Postman.

1. Inicia la API e importa la colección TV Hub Mini.
2. Ejecuta las solicitudes en el orden de la colección. Si cambiaste el puerto, actualiza `baseUrl` en las variables de la colección.
3. El POST válido guarda el ID para el GET siguiente. La última solicitud comprueba que el listado creció en un solo canal. Puedes volver a ejecutar la colección o reiniciar la API para recuperar los datos iniciales.

Para correr la misma colección desde la terminal con el servidor activo:

```sh
npx --yes --package newman@6.2.3 -- newman run postman/tv-hub-mini.postman_collection.json
```

## Código y grabación

`src/types/` define el modelo, `src/data/` contiene los registros de ejemplo y `src/services/` opera sobre el arreglo. Las rutas llaman a los controladores para responder y validar las solicitudes. `src/app.ts` exporta la app y `src/server.ts` abre el puerto. GitHub Actions ejecuta `npm ci` y `npm test` con Node.js 24 en cada push a `recording/ws-05-todos`.

En la rama de WS-05, `docs/`, `examples/`, `postman/` y `tests/` se conservan como materiales locales. Si tienes esos archivos, consulta `docs/checkpoints.md` para la guía de grabación o ejecuta `npm run test:local` para correr la suite local. El equivalente TypeScript de `examples/javascript/channels.js` está en el tag `ts-01-end`.
