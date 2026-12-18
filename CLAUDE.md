# CLAUDE.md

Este archivo orienta a Claude Code (claude.ai/code) cuando trabaja con el código de este repositorio.

## Proyecto

UI de chat minimalista: React 19 + Vite 8 + Tailwind CSS v4, en JavaScript (sin TypeScript). Se conecta al backend Spring Boot `../chat-reat-backend` (puerto 8080) por WebSocket + STOMP (`@stomp/stompjs`) y REST. Los textos de la interfaz están en español. Para probar hace falta el backend arrancado (`.\mvnw.cmd -DskipTests spring-boot:run` en esa carpeta).

## Comandos

```bash
npm install
npm run dev       # servidor de desarrollo de Vite (http://localhost:5173)
npm run build     # build de producción en dist/; úsalo para comprobar que todo compila
npm run preview   # sirve el dist/ ya construido
```

No hay linter, formateador ni tests configurados. `.claude/launch.json` define la configuración `chat-react` (puerto 5173, `--strictPort`) para el navegador de vista previa de la app de escritorio.

## Arquitectura

- **Todo el estado del chat y la conexión están en `src/hooks/useChat.js`.** Ahí viven `status` (`'disconnected' | 'connecting' | 'connected'`), `username`, `messages`, `events`, `typingUsers`, `onlineCount`, `error` y las funciones `connect` / `disconnect` / `sendMessage` / `clearError`. Los componentes solo presentan: reciben esos datos por props desde `App.jsx` y ninguno habla con el backend. El cliente STOMP se guarda en un `useRef` (sin reconexión automática: `reconnectDelay: 0`).
- **Contrato con el backend en `src/services/chatApi.js`** (sin React): `WS_URL`, destinos STOMP, `toMessage` (DTO del backend → forma de UI), `fetchHistory` y `mergeMessages`. Flujo de `connect`: abre `/ws`; al conectar se suscribe a `/topic/messages`, `/topic/users` (contador), `/topic/events` (avisos "Pedro se ha conectado al chat" / "ha salido del chat": se guardan en `events`, no se persisten en el backend y `MessageList` los intercala con los mensajes por hora con `buildTimeline`, mostrándolos con `SystemNotice`), `/topic/typing` (quién está escribiendo → `typingUsers`, mostrado por `TypingIndicator` encima del campo; se ignora el propio nombre), `/user/queue/joined` (confirmación → `connected`) y `/user/queue/errors` (antes de unirse, p. ej. "nombre en uso", cierra la conexión y deja el error); recarga el historial y publica `/app/chat.join`. `sendMessage` publica en `/app/chat.send` y devuelve `true`/`false` para que `MessageInput` sepa si vaciar el campo; el mensaje se añade cuando el servidor lo reenvía (con su id y hora). El historial (`GET /api/messages`) se carga también al montar, antes de conectarse.
- **Estado "escribiendo":** `MessageInput` llama a `notifyTyping(texto)` en cada cambio; `useChat` publica `/app/chat.typing` con `{ typing: true }` como mucho cada `TYPING.HEARTBEAT` (3 s) y `{ typing: false }` tras `TYPING.IDLE` (2 s) sin teclear, con el campo vacío o al enviar. Al recibir, cada nombre caduca tras `TYPING.TTL` (6 s) sin noticias y se quita al llegar un mensaje suyo o su evento `LEFT`. El backend no guarda este estado: la caducidad en el cliente es lo que evita avisos colgados. Los tiempos están en `chatApi.js`.
- **Emojis:** `EmojiPicker` (botón a la izquierda de "Enviar") abre un panel por categorías anclado a la caja del campo; se cierra al pulsar fuera o con Escape. Con ratón o táctil el emoji se inserta en la posición del cursor y el foco vuelve al campo; con teclado el foco se queda en el panel. Los datos y la conversión de emoticonos están en `src/data/emojis.js` (sin React): `EMOTICONS` mapea atajos (`:)`, `:D`, `<3`, `(y)`…) a emojis y `convertEmoticons(texto, { final, caret })` solo sustituye atajos sueltos (precedidos de inicio o espacio). Mientras se escribe se convierte al teclear el espacio siguiente; al enviar (`final: true`) también el atajo del final. Así no se tocan URLs ni `a:b`. El cursor se conserva con `pendingCaretRef` + `useLayoutEffect` en `MessageInput`. El backend no sabe nada de esto: recibe el texto ya con los emojis.
- **Proxy de desarrollo:** `vite.config.js` reenvía `/api` y `/ws` (con `ws: true`) a `http://localhost:8080`, así el código usa rutas relativas. El backend permite el origen `http://localhost:5173` (`app.cors.allowed-origins`).
- **Forma de un mensaje:** `{ id, username, timestamp (cadena ISO), text }`; `id` es el numérico del backend y la lista se ordena por él. Un mensaje se muestra como "propio" (a la derecha, en índigo, con la etiqueta "Tú") cuando `message.username === username` y hay conexión; el backend no permite dos sesiones con el mismo nombre.
- **Tema:** modo oscuro por clase. `src/index.css` declara `@custom-variant dark (&:where(.dark, .dark *));`, así que las utilidades `dark:` dependen de la clase `dark` en `<html>`, no de la configuración del sistema. Un script en línea en `index.html` aplica el tema guardado (`localStorage.theme`, o `prefers-color-scheme` si no hay ninguno) antes del primer pintado para evitar el parpadeo; `src/hooks/useTheme.js` lee esa clase inicial y mantiene sincronizados la clase y `localStorage`.
- **Tailwind v4** se carga con el plugin `@tailwindcss/vite` en `vite.config.js`; no hay `tailwind.config.js` ni configuración de PostCSS. Las personalizaciones se hacen en CSS (`@theme`, `@custom-variant`) dentro de `src/index.css`.
- **Enviar con Enter** funciona por el `onSubmit` nativo del `<form>` (en `MessageInput` y en el formulario de usuario de `ConnectionControls`), no con manejadores de teclado. El campo de mensaje es un `<input>` de una sola línea.
- **Memoización manual** (no hay React Compiler): `Header`, `MessageList`, `MessageItem`, `MessageInput`, `ThemeToggle` y `Avatar` están envueltos en `memo`, y los callbacks de los hooks (`connect`, `disconnect`, `toggleTheme`) son estables con `useCallback`. Para no romperlo, no pases a estos componentes objetos, arrays ni funciones creados en cada render. `sendMessage` cambia solo al conectar o desconectar.
- **Scroll de la lista** (`MessageList`): baja al final solo si el usuario ya estaba abajo (a menos de 80 px) o si el mensaje nuevo es suyo; si subió a leer, no lo mueve. Usa `useEffectEvent` (React 19.2+) para leer valores actuales sin meterlos en las dependencias, y un `ResizeObserver` para mantener el final visible cuando el área se encoge (teclado móvil).
- Los iconos y el spinner son elementos JSX estáticos en `src/components/icons.jsx`; no hay librerías de UI ni de iconos. Las animaciones respetan `prefers-reduced-motion` con `motion-reduce:`. Estilo visual: neutros `zinc` con acento `indigo`, `rounded-xl`/`rounded-2xl` y sombras suaves. La disposición es una tarjeta a pantalla completa (`h-dvh`) con cabecera, lista con scroll y campo de entrada; en móvil (`< sm`) la tarjeta ocupa todo el ancho sin márgenes.

## Skills del proyecto

Las skills están en `.claude/skills/` (con una copia en `.agents/skills/` para otros agentes) y su versión está fijada en `skills-lock.json`. Ambas vienen de `vercel-labs/agent-skills`.

### `vercel-react-best-practices`

**Qué es:** guía de rendimiento para React y Next.js mantenida por Vercel: 70 reglas en 8 categorías ordenadas por impacto (cascadas de `await`, tamaño del bundle, servidor, carga de datos en el cliente, re-renders, renderizado, JavaScript y patrones avanzados). Cada regla tiene su propio archivo en `rules/`.

**Cuándo se activa:** de forma automática cuando la tarea consiste en escribir, revisar o refactorizar código React: crear o cambiar componentes, añadir carga de datos, optimizar el bundle o resolver problemas de rendimiento. También se puede llamar a mano con `/vercel-react-best-practices`.

**En este proyecto:** las reglas que aplican son las de cliente: `rerender-*`, `rendering-*`, `js-*`, `client-*`, `bundle-*` y `advanced-*`. Las reglas `server-*`, `async-api-routes` y las específicas de Next.js (`next/dynamic`, server actions) no aplican, porque esto es una SPA con Vite y sin servidor propio. Será relevante sobre todo al conectar el backend dentro de `useChat` (suscripciones, listeners, `useEffect`).

### `web-design-guidelines`

**Qué es:** revisa código de UI contra las Web Interface Guidelines de Vercel: accesibilidad, foco, formularios, animaciones, tipografía, rendimiento visual, etc. Las reglas están incluidas en la skill (`references/command.md`, fijadas a un commit concreto) y no se descargan de la red. El resultado es una lista de hallazgos con formato `archivo:línea`.

**Cuándo se activa:** solo cuando se pide una revisión, por ejemplo "revisa mi UI", "comprueba la accesibilidad", "audita el diseño", "revisa la UX" o "compara mi sitio con las buenas prácticas". No se activa al escribir código normal. Se puede llamar a mano indicando archivos o un patrón: `/web-design-guidelines src/components/*.jsx`. Si no se indican archivos, pregunta cuáles revisar.
