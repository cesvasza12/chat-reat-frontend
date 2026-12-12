import { useCallback, useEffect, useRef, useState } from 'react'
import { sampleMessages } from '../data/sampleMessages'

/**
 * Estado del chat 100 % en el cliente.
 * Los puntos marcados con TODO(backend) son donde se enchufará
 * el cliente de Spring Boot (p. ej. WebSocket + STOMP).
 *
 * status: 'disconnected' | 'connecting' | 'connected'
 */
export function useChat() {
  const [status, setStatus] = useState('disconnected')
  const [username, setUsername] = useState('')
  const [messages, setMessages] = useState(sampleMessages)
  const connectTimer = useRef(null)

  useEffect(() => () => clearTimeout(connectTimer.current), [])

  const connect = useCallback((name) => {
    const trimmed = name.trim()
    if (!trimmed) return
    setStatus('connecting')
    // TODO(backend): abrir conexión con el servidor y registrar al usuario.
    // Simulamos una pequeña latencia para mostrar el estado "conectando".
    connectTimer.current = setTimeout(() => {
      setUsername(trimmed)
      setStatus('connected')
    }, 400)
  }, [])

  const disconnect = useCallback(() => {
    clearTimeout(connectTimer.current)
    // TODO(backend): cerrar la conexión con el servidor.
    setStatus('disconnected')
    setUsername('')
  }, [])

  const sendMessage = useCallback(
    (text) => {
      const trimmed = text.trim()
      if (!trimmed || status !== 'connected') return false
      const message = {
        id: crypto.randomUUID(),
        username,
        timestamp: new Date().toISOString(),
        text: trimmed,
      }
      // TODO(backend): enviar el mensaje al servidor; los mensajes entrantes
      // se añadirán con setMessages desde el handler de suscripción.
      setMessages((prev) => [...prev, message])
      return true
    },
    [status, username],
  )

  return {
    status,
    isConnected: status === 'connected',
    username,
    messages,
    connect,
    disconnect,
    sendMessage,
  }
}
