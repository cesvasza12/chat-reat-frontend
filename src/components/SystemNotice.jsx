import { memo } from 'react'

const timeFormat = new Intl.DateTimeFormat('es', { hour: '2-digit', minute: '2-digit' })

// Punto de color según el tipo de aviso (constante de módulo).
const DOT = { JOINED: 'bg-emerald-500', LEFT: 'bg-zinc-400' }

/** Aviso del sistema centrado en la conversación: "Pedro se ha conectado al chat". */
function SystemNotice({ event }) {
  return (
    <li className="flex justify-center [contain-intrinsic-size:auto_1.75rem] [content-visibility:auto]">
      <p className="inline-flex max-w-full items-center gap-2 rounded-full bg-zinc-100 px-3 py-1 text-xs text-zinc-500 dark:bg-zinc-800/80 dark:text-zinc-400">
        <span className={`size-1.5 shrink-0 rounded-full ${DOT[event.type] ?? DOT.LEFT}`} aria-hidden="true" />
        <span className="truncate">{event.text}</span>
        <time dateTime={event.timestamp} className="shrink-0 text-zinc-400 tabular-nums dark:text-zinc-500">
          {timeFormat.format(new Date(event.timestamp))}
        </time>
      </p>
    </li>
  )
}

export default memo(SystemNotice)
