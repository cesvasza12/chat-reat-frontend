import { memo, useEffect, useEffectEvent, useMemo, useRef } from 'react'
import MessageItem from './MessageItem'
import SystemNotice from './SystemNotice'
import { buildTimeline } from '../services/chatApi'

// Distancia (px) al fondo por debajo de la cual seguimos "pegados" al final.
const STICK_THRESHOLD = 80

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

function MessageList({ messages: chatMessages, events, currentUser }) {
  // Mensajes + avisos de entrada/salida en una sola línea de tiempo. Solo se
  // recalcula cuando cambia alguna de las dos listas.
  const messages = useMemo(() => buildTimeline(chatMessages, events), [chatMessages, events])
  const containerRef = useRef(null)
  // Refs para valores transitorios (rerender-use-ref-transient-values):
  // cambian con cada scroll y no deben provocar renders.
  const stickToBottomRef = useRef(true)
  const isFirstScrollRef = useRef(true)

  const handleScroll = () => {
    const el = containerRef.current
    stickToBottomRef.current = el.scrollHeight - el.scrollTop - el.clientHeight < STICK_THRESHOLD
  }

  // useEffectEvent lee siempre los valores actuales sin añadirlos a las
  // dependencias del efecto (advanced-use-latest / advanced-effect-event-deps).
  const scrollToLatest = useEffectEvent(() => {
    const el = containerRef.current
    if (!el) return
    const last = messages.at(-1)
    const lastIsOwn = currentUser != null && last?.username === currentUser
    // Si el usuario subió a leer mensajes antiguos, no lo movemos,
    // salvo que el mensaje nuevo sea suyo.
    if (!isFirstScrollRef.current && !stickToBottomRef.current && !lastIsOwn) return
    const instant = isFirstScrollRef.current || prefersReducedMotion()
    el.scrollTo({ top: el.scrollHeight, behavior: instant ? 'auto' : 'smooth' })
    isFirstScrollRef.current = false
  })

  // Dependencia primitiva (rerender-dependencies): solo cuando llega un mensaje.
  useEffect(() => {
    scrollToLatest()
  }, [messages.length])

  // Si el área se encoge (p. ej. al abrirse el teclado en móvil) y estábamos
  // al final, seguimos mostrando el último mensaje.
  const hasMessages = messages.length > 0
  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const observer = new ResizeObserver(() => {
      if (stickToBottomRef.current) el.scrollTop = el.scrollHeight
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [hasMessages])

  if (messages.length === 0) {
    return (
      <div className="flex flex-1 items-center justify-center p-6 text-sm text-zinc-400 dark:text-zinc-500">
        Aún no hay mensajes. ¡Escribe el primero!
      </div>
    )
  }

  return (
    <div
      ref={containerRef}
      onScroll={handleScroll}
      className="flex-1 overflow-y-auto overscroll-contain px-4 py-6 sm:px-6"
    >
      <ul className="flex flex-col gap-5" role="log" aria-label="Mensajes">
        {messages.map((m) =>
          m.kind === 'event' ? (
            <SystemNotice key={m.id} event={m} />
          ) : (
            <MessageItem key={m.id} message={m} isOwn={currentUser != null && m.username === currentUser} />
          ),
        )}
      </ul>
    </div>
  )
}

export default memo(MessageList)
