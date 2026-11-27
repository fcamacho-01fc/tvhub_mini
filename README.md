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

## TS-01 · Estado final

```sh
npx tsc --strict --noEmit --target ES2022 --module NodeNext src/channel-demo.ts
npx tsx src/channel-demo.ts
```

Cambia `false` por `"false"` en la llamada a `describeChannel` para obtener un diagnóstico de `tsc`. Restaura el booleano y vuelve a ejecutar ambos comandos.
