// Mensajes de ejemplo para visualizar la UI antes de conectar el backend.
const minutesAgo = (m) => new Date(Date.now() - m * 60_000).toISOString()

export const sampleMessages = [
  { id: 's1', username: 'ana', timestamp: minutesAgo(42), text: '¡Hola a todos! 👋' },
  { id: 's2', username: 'carlos', timestamp: minutesAgo(40), text: 'Hola Ana, ¿qué tal va el proyecto?' },
  {
    id: 's3',
    username: 'ana',
    timestamp: minutesAgo(37),
    text: 'Bien, ya tenemos el frontend listo. Falta conectar el backend con Spring Boot.',
  },
  { id: 's4', username: 'lucia', timestamp: minutesAgo(25), text: '¿Vamos a usar WebSockets con STOMP?' },
  { id: 's5', username: 'carlos', timestamp: minutesAgo(22), text: 'Sí, esa es la idea. Lo vemos mañana en la reunión.' },
  { id: 's6', username: 'lucia', timestamp: minutesAgo(5), text: 'Perfecto, ¡nos vemos! 🚀' },
]
