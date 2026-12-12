import { useState } from 'react'
import Avatar from './Avatar'

const buttonBase =
  'inline-flex h-10 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl px-4 text-sm font-medium shadow-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 disabled:cursor-not-allowed disabled:opacity-60'

export default function ConnectionControls({ status, username, onConnect, onDisconnect }) {
  const [name, setName] = useState('')

  if (status === 'connected') {
    return (
      <div className="flex min-w-0 items-center gap-3">
        <div className="flex min-w-0 items-center gap-2 rounded-xl bg-zinc-100 py-1 pl-1 pr-3 dark:bg-zinc-800">
          <span className="relative">
            <Avatar name={username} size="sm" />
            <span className="absolute -bottom-0.5 -right-0.5 size-3 rounded-full bg-emerald-500 ring-2 ring-zinc-100 dark:ring-zinc-800" />
          </span>
          <span className="truncate text-sm font-medium" title={username}>
            {username}
          </span>
        </div>
        <button
          type="button"
          onClick={onDisconnect}
          className={`${buttonBase} border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800`}
        >
          Desconectar
        </button>
      </div>
    )
  }

  const connecting = status === 'connecting'
  const canConnect = name.trim().length > 0 && !connecting

  return (
    <form
      className="flex min-w-0 items-center gap-2"
      onSubmit={(e) => {
        e.preventDefault()
        if (canConnect) onConnect(name)
      }}
    >
      <label htmlFor="username" className="sr-only">
        Nombre de usuario
      </label>
      <input
        id="username"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Tu usuario"
        autoComplete="off"
        maxLength={24}
        disabled={connecting}
        className="h-10 w-full min-w-0 rounded-xl border border-zinc-200 bg-white px-3 text-sm shadow-sm outline-none transition placeholder:text-zinc-400 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/15 sm:w-44 dark:border-zinc-700 dark:bg-zinc-900 dark:placeholder:text-zinc-500"
      />
      <button
        type="submit"
        disabled={!canConnect}
        className={`${buttonBase} bg-indigo-600 text-white hover:bg-indigo-500`}
      >
        {connecting && (
          <span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" aria-hidden="true" />
        )}
        {connecting ? 'Conectando…' : 'Conectar'}
      </button>
    </form>
  )
}
