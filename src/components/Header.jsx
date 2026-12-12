import ThemeToggle from './ThemeToggle'
import ConnectionControls from './ConnectionControls'

export default function Header({ isDark, onToggleTheme, status, username, onConnect, onDisconnect }) {
  const statusLabel = { connected: 'Conectado', connecting: 'Conectando…', disconnected: 'Desconectado' }[status]
  const dot = { connected: 'bg-emerald-500', connecting: 'bg-amber-400 animate-pulse', disconnected: 'bg-zinc-400' }[status]

  return (
    <header className="flex flex-col gap-3 border-b border-zinc-200/70 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-4 dark:border-zinc-800">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="size-5" aria-hidden="true">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </svg>
          </span>
          <div>
            <h1 className="text-base font-semibold leading-tight">Chat</h1>
            <p className="flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400" aria-live="polite">
              <span className={`size-2 rounded-full ${dot}`} aria-hidden="true" />
              {statusLabel}
            </p>
          </div>
        </div>
        <div className="sm:hidden">
          <ThemeToggle isDark={isDark} onToggle={onToggleTheme} />
        </div>
      </div>

      <div className="flex min-w-0 items-center gap-4">
        <ConnectionControls status={status} username={username} onConnect={onConnect} onDisconnect={onDisconnect} />
        <div className="hidden sm:block">
          <ThemeToggle isDark={isDark} onToggle={onToggleTheme} />
        </div>
      </div>
    </header>
  )
}
