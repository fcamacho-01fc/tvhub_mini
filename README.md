# TV Hub Mini

Laboratorio universitario de Tecnologías de Desarrollo en el Servidor.

## TS-04 · Datos y servicios

Con Node.js 24 LTS, instala las dependencias y ejecuta el ejemplo compilado:

```sh
npm ci
npm run typecheck
npm run build
npm start -- news-24
npm start -- inexistente
```

La primera búsqueda muestra «Noticias 24». La segunda muestra «Canal no encontrado». Cambia `channel?.name ?? "Canal no encontrado"` por `channel.name` en `src/channel-demo.ts` para ver cómo `strict` detecta el acceso a un resultado que puede ser `undefined`. Restaura la expresión y repite las búsquedas.
