import { memo } from 'react'
import ThemeToggle from './ThemeToggle'
import ConnectionControls from './ConnectionControls'
import { chatIcon } from './icons'

// Constante de módulo: antes se creaban dos objetos en cada render.
const STATUS = {
  connected: { label: 'Conectado', dot: 'bg-emerald-500' },
  connecting: { label: 'Conectando…', dot: 'bg-amber-400 animate-pulse motion-reduce:animate-none' },
  disconnected: { label: 'Desconectado', dot: 'bg-zinc-400' },
}

function Header({
  isDark,
  onToggleTheme,
  status,
  username,
  onlineCount,
  error,
  onConnect,
  onDisconnect,
  onClearError,
}) {
  const { label, dot } = STATUS[status]

  // Un solo ThemeToggle: el orden visual cambia con CSS (order-*) en vez de
  // montar dos copias y ocultar una según el breakpoint.
  return (
    <header className="flex flex-wrap items-center gap-3 border-b border-zinc-200/70 px-4 py-3 sm:flex-nowrap sm:gap-4 sm:px-6 sm:py-4 dark:border-zinc-800">
      <div className="order-1 flex min-w-0 flex-1 items-center gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
          {chatIcon}
        </span>
        <div className="min-w-0">
          <h1 className="text-base font-semibold leading-tight">Chat</h1>
          <p className="flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400" role="status">
            <span className={`size-2 rounded-full ${dot}`} aria-hidden="true" />
            {label}
            {status === 'connected' ? <span className="tabular-nums"> · {onlineCount} en línea</span> : null}
          </p>
        </div>
      </div>

      <div className="order-3 flex w-full min-w-0 sm:order-2 sm:w-auto">
        <ConnectionControls
          status={status}
          username={username}
          serverError={error}
          onConnect={onConnect}
          onDisconnect={onDisconnect}
          onClearError={onClearError}
        />
      </div>

      <div className="order-2 sm:order-3">
        <ThemeToggle isDark={isDark} onToggle={onToggleTheme} />
      </div>
    </header>
  )
}

export default memo(Header)
