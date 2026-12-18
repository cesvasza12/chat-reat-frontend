import { useCallback, useEffect, useRef, useState } from 'react'
import { Client } from '@stomp/stompjs'
import { DESTINATIONS, TYPING, WS_URL, fetchHistory, mergeMessages, toEvent, toMessage } from '../services/chatApi'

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
  // Otros usuarios que están escribiendo ahora mismo, en orden de llegada.
  const [typingUsers, setTypingUsers] = useState([])
  // El cliente STOMP es un valor transitorio: no debe provocar renders (rerender-use-ref-transient-values).
  const clientRef = useRef(null)
  // Temporizadores de caducidad de cada usuario que escribe (lado receptor).
  const typingTimersRef = useRef(new Map())
  // Estado propio de "escribiendo" (lado emisor): si está activo, último envío y temporizador de inactividad.
  const ownTypingRef = useRef({ active: false, lastSent: 0, idleTimer: null })

  const addMessages = useCallback((incoming) => {
    setMessages((prev) => mergeMessages(prev, incoming)) // setState funcional
  }, [])

  // --- Recepción: quién está escribiendo ---
  // Devuelven el mismo array si no cambia nada, así TypingIndicator (memo) no se re-renderiza.
  const removeTyping = useCallback((name) => {
    clearTimeout(typingTimersRef.current.get(name))
    typingTimersRef.current.delete(name)
    setTypingUsers((prev) => (prev.includes(name) ? prev.filter((n) => n !== name) : prev))
  }, [])

  const markTyping = useCallback(
    (name) => {
      clearTimeout(typingTimersRef.current.get(name))
      typingTimersRef.current.set(
        name,
        setTimeout(() => removeTyping(name), TYPING.TTL),
      )
      setTypingUsers((prev) => (prev.includes(name) ? prev : [...prev, name]))
    },
    [removeTyping],
  )

  const clearTyping = useCallback(() => {
    typingTimersRef.current.forEach(clearTimeout)
    typingTimersRef.current.clear()
    setTypingUsers((prev) => (prev.length === 0 ? prev : []))
    const own = ownTypingRef.current
    clearTimeout(own.idleTimer)
    own.active = false
  }, [])

  // --- Emisión: avisar de que yo estoy escribiendo ---
  const stopTyping = useCallback(() => {
    const own = ownTypingRef.current
    clearTimeout(own.idleTimer)
    if (!own.active) return
    own.active = false
    const client = clientRef.current
    if (client?.connected) {
      client.publish({ destination: DESTINATIONS.typing, body: JSON.stringify({ typing: false }) })
    }
  }, [])

  // Historial visible incluso antes de conectarse.
  useEffect(() => {
    const controller = new AbortController()
    fetchHistory(controller.signal).then(addMessages, ignoreAbort)
    return () => controller.abort()
  }, [addMessages])

  // Cierra la conexión y los temporizadores al desmontar.
  useEffect(
    () => () => {
      clientRef.current?.deactivate()
      typingTimersRef.current.forEach(clearTimeout)
      clearTimeout(ownTypingRef.current.idleTimer)
    },
    [],
  )

  const resetSession = useCallback(() => {
    setStatus('disconnected')
    setUsername('')
    setOnlineCount(0)
    clearTyping()
  }, [clearTyping])

  const connect = useCallback(
    (name) => {
      const trimmed = name.trim()
      if (!trimmed || clientRef.current) return
      setError('')
      setStatus('connecting')

      let joined = false
      let me = null // nombre confirmado por el servidor, para ignorar mi propio "escribiendo"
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
        client.subscribe(DESTINATIONS.messages, (frame) => {
          const message = toMessage(JSON.parse(frame.body))
          removeTyping(message.username) // ya envió: deja de "escribir"
          addMessages([message])
        })
        client.subscribe(DESTINATIONS.users, (frame) => setOnlineCount(JSON.parse(frame.body).length))
        client.subscribe(DESTINATIONS.events, (frame) => {
          const event = toEvent(JSON.parse(frame.body))
          if (event.type === 'LEFT') removeTyping(event.username)
          setEvents((prev) => [...prev, event])
        })
        client.subscribe(DESTINATIONS.typingUpdates, (frame) => {
          const { username: name, typing } = JSON.parse(frame.body)
          if (name === me) return
          if (typing) markTyping(name)
          else removeTyping(name)
        })
        client.subscribe(DESTINATIONS.joined, (frame) => {
          joined = true
          me = JSON.parse(frame.body).username
          setUsername(me)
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
    [addMessages, resetSession, markTyping, removeTyping],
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
      stopTyping()
      return true
    },
    [status, stopTyping],
  )

  /**
   * Llamar con el texto actual del campo en cada cambio. Avisa `typing: true` al empezar
   * y como mucho cada TYPING.HEARTBEAT; avisa `false` tras TYPING.IDLE sin teclear o si
   * el campo queda vacío. Solo cambia al conectar o desconectar (MessageInput es memo).
   */
  const notifyTyping = useCallback(
    (text) => {
      const client = clientRef.current
      if (status !== 'connected' || !client?.connected) return
      if (!text.trim()) {
        stopTyping()
        return
      }
      const own = ownTypingRef.current
      const now = Date.now()
      if (!own.active || now - own.lastSent >= TYPING.HEARTBEAT) {
        client.publish({ destination: DESTINATIONS.typing, body: JSON.stringify({ typing: true }) })
        own.active = true
        own.lastSent = now
      }
      clearTimeout(own.idleTimer)
      own.idleTimer = setTimeout(stopTyping, TYPING.IDLE)
    },
    [status, stopTyping],
  )

  return {
    status,
    isConnected: status === 'connected',
    username,
    messages,
    events,
    typingUsers,
    onlineCount,
    error,
    connect,
    disconnect,
    sendMessage,
    notifyTyping,
    clearError,
  }
}
