# TV Hub Mini

Laboratorio universitario de Tecnologías de Desarrollo en el Servidor.

## TS-01 · Estado inicial

Con Node.js 24 LTS, ejecuta:

```sh
npm ci
npm run demo:js
npm run demo:js -- --broken
```

La primera ejecución muestra «Noticias 24 está inactivo». Con `--broken`, JavaScript recibe la cadena `"false"` y muestra «Noticias 24 está activo».
