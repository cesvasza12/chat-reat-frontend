// Contrato con el backend Spring Boot (chat-reat-backend). Sin React: solo URLs,
// destinos STOMP y conversión de datos. En desarrollo Vite reenvía /api y /ws al backend.

const wsProtocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
export const WS_URL = `${wsProtocol}//${window.location.host}/ws`

export const DESTINATIONS = {
  join: '/app/chat.join',
  send: '/app/chat.send',
  typing: '/app/chat.typing',
  typingUpdates: '/topic/typing',
  messages: '/topic/messages',
  users: '/topic/users',
  events: '/topic/events',
  joined: '/user/queue/joined',
  errors: '/user/queue/errors',
}

/**
 * Tiempos del estado "escribiendo" (ms). Mientras se escribe se reenvía `typing: true`
 * como mucho cada HEARTBEAT; tras IDLE sin teclear se envía `false`. Quien lo recibe lo
 * hace caducar tras TTL sin noticias (HEARTBEAT + IDLE + margen), por si el `false` se pierde.
 */
export const TYPING = { HEARTBEAT: 3000, IDLE: 2000, TTL: 6000 }

/** ChatMessageDto del backend -> forma que usan los componentes. */
export const toMessage = ({ id, username, content, sentAt }) => ({
  id,
  username,
  timestamp: sentAt,
  text: content,
})

/**
 * ChatEventDto del backend (entrada/salida de un usuario) -> aviso del sistema.
 * El servidor no les da id porque no se guardan; se deriva uno estable para la key de React.
 */
export const toEvent = ({ type, username, message, occurredAt }) => ({
  id: `event-${type}-${username}-${occurredAt}`,
  kind: 'event',
  type,
  username,
  timestamp: occurredAt,
  text: message,
})

/**
 * Une mensajes (ordenados por id) y avisos (en orden de llegada) en una sola
 * línea de tiempo ordenada por la hora del servidor. Ambas listas ya vienen
 * ordenadas, así que basta una mezcla lineal.
 */
export function buildTimeline(messages, events) {
  if (events.length === 0) return messages
  const timeline = []
  let i = 0
  let j = 0
  while (i < messages.length && j < events.length) {
    if (Date.parse(events[j].timestamp) < Date.parse(messages[i].timestamp)) timeline.push(events[j++])
    else timeline.push(messages[i++])
  }
  while (i < messages.length) timeline.push(messages[i++])
  while (j < events.length) timeline.push(events[j++])
  return timeline
}

/** Últimos mensajes guardados en el backend, del más antiguo al más reciente. */
export async function fetchHistory(signal) {
  const response = await fetch('/api/messages', { signal })
  if (!response.ok) throw new Error(`GET /api/messages respondió ${response.status}`)
  const data = await response.json()
  return data.map(toMessage)
}

/**
 * Añade mensajes sin duplicar por id: el historial (REST) y los mensajes en
 * tiempo real (WebSocket) pueden traer el mismo mensaje. Mantiene el orden por id,
 * que el backend asigna de forma creciente.
 */
export function mergeMessages(prev, incoming) {
  const known = new Set(prev.map((m) => m.id))
  const fresh = incoming.filter((m) => !known.has(m.id))
  if (fresh.length === 0) return prev
  return [...prev, ...fresh].toSorted((a, b) => a.id - b.id)
}
