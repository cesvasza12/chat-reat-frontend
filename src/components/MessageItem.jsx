import { memo } from 'react'
import Avatar from './Avatar'

const timeFormat = new Intl.DateTimeFormat('es', { hour: '2-digit', minute: '2-digit' })

function MessageItem({ message, isOwn }) {
  const time = timeFormat.format(new Date(message.timestamp))

  // content-visibility:auto (rendering-content-visibility): el navegador
  // salta layout y pintado de los mensajes fuera de pantalla cuando la
  // conversación crece. "auto" en contain-intrinsic-size recuerda la altura real.
  return (
    <li
      className={`flex items-end gap-2.5 [contain-intrinsic-size:auto_4.5rem] [content-visibility:auto] ${
        isOwn ? 'flex-row-reverse' : ''
      }`}
    >
      <Avatar name={message.username} />
      <div className={`flex max-w-[80%] flex-col gap-1 sm:max-w-[70%] ${isOwn ? 'items-end' : 'items-start'}`}>
        <div className="flex items-baseline gap-2 px-1 text-xs">
          <span className="font-semibold text-zinc-700 dark:text-zinc-200" translate="no">
            {isOwn ? 'Tú' : message.username}
          </span>
          <time dateTime={message.timestamp} className="text-zinc-400 tabular-nums dark:text-zinc-500">
            {time}
          </time>
        </div>
        <p
          className={`whitespace-pre-wrap break-words rounded-2xl px-4 py-2.5 text-sm leading-relaxed shadow-sm ${
            isOwn
              ? 'rounded-br-md bg-indigo-600 text-white'
              : 'rounded-bl-md bg-white text-zinc-800 ring-1 ring-zinc-200/70 dark:bg-zinc-800 dark:text-zinc-100 dark:ring-zinc-700/60'
          }`}
        >
          {message.text}
        </p>
      </div>
    </li>
  )
}

export default memo(MessageItem)
