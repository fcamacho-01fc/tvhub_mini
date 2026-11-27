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

## Comandos de comprobación

```sh
npx tsc --strict --noEmit --target ES2022 --module NodeNext src/channel-demo.ts
npx tsx src/channel-demo.ts
```

## TS-02 · Estado final

El ejemplo ahora usa la interfaz `Channel`. Verifica los tipos con el comando de `tsc` de arriba y prueba las dos ramas de la guarda:

```sh
npx tsx src/channel-demo.ts sports
npx tsx src/channel-demo.ts music
```

Cambia `category: "news"` por `category: "music"` en el objeto `channel`. Ejecuta `tsc` para ver el diagnóstico y restaura `"news"`.
