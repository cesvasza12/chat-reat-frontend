import { useEffect, useRef } from 'react'
import MessageItem from './MessageItem'

export default function MessageList({ messages, currentUser }) {
  const endRef = useRef(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages.length])

  if (messages.length === 0) {
    return (
      <div className="flex flex-1 items-center justify-center p-6 text-sm text-zinc-400 dark:text-zinc-500">
        Aún no hay mensajes. ¡Escribe el primero!
      </div>
    )
  }

  return (
    <div className="flex-1 overflow-y-auto overscroll-contain px-4 py-6 sm:px-6">
      <ul className="flex flex-col gap-5" aria-live="polite" aria-label="Mensajes">
        {messages.map((m) => (
          <MessageItem key={m.id} message={m} isOwn={!!currentUser && m.username === currentUser} />
        ))}
      </ul>
      <div ref={endRef} />
    </div>
  )
}
