# chat-reat-frontend

UI de chat minimalista: React 19 + Vite 8 + Tailwind CSS v4, en JavaScript (sin TypeScript). Se conecta al
backend Spring Boot [`chat-reat-backend`](../chat-reat-backend) por WebSocket + STOMP (`@stomp/stompjs`)
para enviar y recibir mensajes en tiempo real, y por REST para cargar el historial. Los textos de la
interfaz están en español.

## Ejecutar

1. Backend (puerto 8080), en `../chat-reat-backend`: `.\mvnw.cmd -DskipTests spring-boot:run`
2. Frontend (puerto 5173): `npm install` (solo la primera vez) y `npm run dev`
3. Abrir http://localhost:5173 en dos pestañas, conectarse con nombres distintos y chatear.

En desarrollo, Vite reenvía `/api` y `/ws` a `http://localhost:8080` (proxy en `vite.config.js`), así que
el código usa rutas relativas.
