# TV Hub Mini

Laboratorio universitario de Tecnologías de Desarrollo en el Servidor.

## TS-03 · Configuración y compilación

Con Node.js 24 LTS, instala las dependencias y ejecuta el ejemplo compilado:

```sh
npm ci
npm run typecheck
npm run build
npm start -- sports
```

`npm run dev` ejecuta el ejemplo con recarga. Para provocar un error de resolución con `NodeNext`, cambia `"./types/channel.js"` por `"./types/channel"` en `src/channel-demo.ts`, comprueba el diagnóstico con `npm run typecheck` y restaura el import.
