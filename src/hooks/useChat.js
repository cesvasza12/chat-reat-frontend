import { useCallback, useEffect, useRef, useState } from 'react'
import { Client } from '@stomp/stompjs'
import { DESTINATIONS, WS_URL, fetchHistory, mergeMessages, toEvent, toMessage } from '../services/chatApi'

const ignoreAbort = (err) => {
  if (err.name !== 'AbortError') console.warn('No se pudo cargar el historial:', err.message)
}

/**
 * Estado del chat conectado al backend Spring Boot por WebSocket + STOMP.
 *
 * status: 'disconnected' | 'connecting' | 'connected'
 * error: último error de conexión o de registro ('' si no hay)
 */
export function useChat() {
  const [status, setStatus] = useState('disconnected')
  const [username, setUsername] = useState('')
  const [messages, setMessages] = useState([])
  // Avisos de entrada/salida ("Pedro se ha conectado al chat"). No hay historial:
  // solo se ven los que llegan mientras este cliente está conectado.
  const [events, setEvents] = useState([])
  const [onlineCount, setOnlineCount] = useState(0)
  const [error, setError] = useState('')
  // El cliente STOMP es un valor transitorio: no debe provocar renders (rerender-use-ref-transient-values).
  const clientRef = useRef(null)

  const addMessages = useCallback((incoming) => {
    setMessages((prev) => mergeMessages(prev, incoming)) // setState funcional
  }, [])

  // Historial visible incluso antes de conectarse.
  useEffect(() => {
    const controller = new AbortController()
    fetchHistory(controller.signal).then(addMessages, ignoreAbort)
    return () => controller.abort()
  }, [addMessages])

  // Cierra la conexión al desmontar.
  useEffect(() => () => clientRef.current?.deactivate(), [])

  const resetSession = useCallback(() => {
    setStatus('disconnected')
    setUsername('')
    setOnlineCount(0)
  }, [])

  const connect = useCallback(
    (name) => {
      const trimmed = name.trim()
      if (!trimmed || clientRef.current) return
      setError('')
      setStatus('connecting')

      let joined = false
      const client = new Client({ brokerURL: WS_URL, reconnectDelay: 0 })

      // Cierra este cliente y muestra el motivo, salvo que ya se desconectara a propósito.
      const fail = (message) => {
        if (clientRef.current !== client) return
        clientRef.current = null
        client.deactivate()
        resetSession()
        setError(message)
      }

      client.onConnect = () => {
        client.subscribe(DESTINATIONS.messages, (frame) => addMessages([toMessage(JSON.parse(frame.body))]))
        client.subscribe(DESTINATIONS.users, (frame) => setOnlineCount(JSON.parse(frame.body).length))
        client.subscribe(DESTINATIONS.events, (frame) => {
          const event = toEvent(JSON.parse(frame.body))
          setEvents((prev) => [...prev, event])
        })
        client.subscribe(DESTINATIONS.joined, (frame) => {
          joined = true
          setUsername(JSON.parse(frame.body).username)
          setStatus('connected')
        })
        client.subscribe(DESTINATIONS.errors, (frame) => {
          const { error: message } = JSON.parse(frame.body)
          if (joined) console.warn('Error del chat:', message)
          else fail(message) // p. ej. nombre en uso
        })
        // Recupera lo que se haya escrito mientras estaba desconectado.
        fetchHistory().then(addMessages, ignoreAbort)
        client.publish({ destination: DESTINATIONS.join, body: JSON.stringify({ username: trimmed }) })
      }
      client.onStompError = (frame) => fail(frame.headers.message || 'Error del servidor')
      client.onWebSocketClose = () =>
        fail(joined ? 'Se perdió la conexión con el servidor' : 'No se pudo conectar con el servidor')

      clientRef.current = client
      client.activate()
    },
    [addMessages, resetSession],
  )

  const disconnect = useCallback(() => {
    const client = clientRef.current
    clientRef.current = null // antes de desactivar, para que onWebSocketClose no muestre error
    client?.deactivate()
    resetSession()
  }, [resetSession])

  const clearError = useCallback(() => setError(''), [])

  // Solo cambia al conectar o desconectar, así MessageInput (memo) no se
  // vuelve a renderizar con cada mensaje nuevo. El mensaje aparece en la lista
  // cuando el servidor lo reenvía por /topic/messages (con su id y hora).
  const sendMessage = useCallback(
    (text) => {
      const trimmed = text.trim()
      const client = clientRef.current
      if (!trimmed || status !== 'connected' || !client?.connected) return false
      client.publish({ destination: DESTINATIONS.send, body: JSON.stringify({ content: trimmed }) })
      return true
    },
    [status],
  )

  return {
    status,
    isConnected: status === 'connected',
    username,
    messages,
    events,
    onlineCount,
    error,
    connect,
    disconnect,
    sendMessage,
    clearError,
  }
}
