import { memo } from 'react'

function typingLabel(users) {
  if (users.length === 1) return `${users[0]} está escribiendo`
  if (users.length === 2) return `${users[0]} y ${users[1]} están escribiendo`
  return `${users[0]}, ${users[1]} y ${users.length - 2} más están escribiendo`
}

// Puntos animados estáticos (rendering-hoist-jsx); se quedan quietos con prefers-reduced-motion.
const dots = (
  <span className="inline-flex items-end gap-0.5 pb-0.5" aria-hidden="true">
    <span className="size-1 animate-bounce rounded-full bg-current [animation-delay:-0.3s] motion-reduce:animate-none" />
    <span className="size-1 animate-bounce rounded-full bg-current [animation-delay:-0.15s] motion-reduce:animate-none" />
    <span className="size-1 animate-bounce rounded-full bg-current motion-reduce:animate-none" />
  </span>
)

/**
 * "Pedro está escribiendo…" encima del campo de mensaje. Ocupa siempre la misma
 * altura para que la conversación no salte al aparecer o desaparecer.
 */
function TypingIndicator({ users }) {
  return (
    <div className="h-6 shrink-0 px-5 sm:px-7" role="status" aria-live="polite">
      {users.length > 0 ? (
        <p className="flex min-w-0 items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400">
          <span className="truncate" translate="no">
            {typingLabel(users)}
          </span>
          {dots}
        </p>
      ) : null}
    </div>
  )
}

export default memo(TypingIndicator)
