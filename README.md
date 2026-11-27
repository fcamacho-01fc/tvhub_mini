# TV Hub Mini

Laboratorio universitario de Tecnologías de Desarrollo en el Servidor.

## TS-05 · API de lectura

Con Node.js 24 LTS, ejecuta:

```sh
npm ci
npm run typecheck
npm run build
npm start
```

Desde Postman, envía solicitudes GET a estas direcciones:

| URL | Resultado |
|---|---|
| `http://127.0.0.1:3000/api/channels` | `200` con tres canales |
| `http://127.0.0.1:3000/api/channels/news-24` | `200` con Noticias 24 |
| `http://127.0.0.1:3000/api/channels/inexistente` | `404` en JSON |

En `src/controllers/channels.controller.ts`, comenta el `return;` del bloque que responde con el canal encontrado. Inicia el servidor con `npm run dev` y solicita `news-24`. El cliente recibe el `200` y la terminal muestra `ERR_HTTP_HEADERS_SENT` porque el controlador intenta enviar un `404` después. Restaura el `return;` y repite la petición.
