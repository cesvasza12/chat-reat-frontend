import { useRef, useState } from 'react'
import Avatar from './Avatar'
import { spinner } from './icons'

const buttonBase =
  'inline-flex h-10 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl px-4 text-sm font-medium shadow-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 disabled:cursor-not-allowed disabled:opacity-60'

export default function ConnectionControls({ status, username, serverError, onConnect, onDisconnect, onClearError }) {
  const [name, setName] = useState('')
  const [localError, setLocalError] = useState('')
  const inputRef = useRef(null)
  // Error de validación local o del servidor (nombre en uso, servidor caído...).
  const error = localError || serverError

  if (status === 'connected') {
    return (
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <div className="flex min-w-0 items-center gap-2 rounded-xl bg-zinc-100 py-1 pl-1 pr-3 dark:bg-zinc-800">
          <span className="relative shrink-0">
            <Avatar name={username} size="sm" />
            <span className="absolute -bottom-0.5 -right-0.5 size-3 rounded-full bg-emerald-500 ring-2 ring-zinc-100 dark:ring-zinc-800" />
          </span>
          <span className="truncate text-sm font-medium" title={username} translate="no">
            {username}
          </span>
        </div>
        <button
          type="button"
          onClick={onDisconnect}
          className={`${buttonBase} ml-auto border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 sm:ml-0 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800`}
        >
          Desconectar
        </button>
      </div>
    )
  }

  const connecting = status === 'connecting'

  // La validación vive en el evento de envío (rerender-move-effect-to-event).
  // El botón queda activo y el error aparece junto al campo, en vez de
  // deshabilitar el botón sin explicar por qué.
  const handleSubmit = (e) => {
    e.preventDefault()
    if (connecting) return
    if (!name.trim()) {
      setLocalError('Escribe un nombre de usuario')
      inputRef.current?.focus()
      return
    }
    onConnect(name)
  }

  return (
    <form className="flex min-w-0 flex-1 items-center gap-2" onSubmit={handleSubmit} noValidate>
      <div className="relative min-w-0 flex-1 sm:w-44 sm:flex-none">
        <label htmlFor="username" className="sr-only">
          Nombre de usuario
        </label>
        <input
          id="username"
          name="username"
          ref={inputRef}
          value={name}
          onChange={(e) => {
            setName(e.target.value)
            if (localError) setLocalError('')
            if (serverError) onClearError()
          }}
          placeholder="Tu usuario…"
          autoComplete="off"
          spellCheck={false}
          maxLength={24}
          disabled={connecting}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? 'username-error' : undefined}
          className={`h-10 w-full rounded-xl border bg-white px-3 text-sm shadow-sm outline-none transition placeholder:text-zinc-400 focus:ring-4 dark:bg-zinc-900 dark:placeholder:text-zinc-500 ${
            error
              ? 'border-rose-400 focus:border-rose-400 focus:ring-rose-500/15'
              : 'border-zinc-200 focus:border-indigo-400 focus:ring-indigo-500/15 dark:border-zinc-700'
          }`}
        />
        {error ? (
          <p
            id="username-error"
            role="alert"
            className="absolute left-0 top-full z-10 mt-1.5 whitespace-nowrap rounded-lg bg-rose-600 px-2 py-1 text-xs font-medium text-white shadow-md"
          >
            {error}
          </p>
        ) : null}
      </div>
      <button type="submit" disabled={connecting} className={`${buttonBase} bg-indigo-600 text-white hover:bg-indigo-500`}>
        {connecting ? spinner : null}
        {connecting ? 'Conectando…' : 'Conectar'}
      </button>
    </form>
  )
}
