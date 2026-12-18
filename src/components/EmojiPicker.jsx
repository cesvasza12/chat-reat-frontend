import { memo, useEffect, useId, useRef, useState } from 'react'
import { EMOJI_CATEGORIES, EMOTICON_HINTS } from '../data/emojis'
import { smileIcon } from './icons'

/**
 * Botón con un panel de emojis por categorías.
 * onSelect(emoji, { fromPointer }) recibe el emoji elegido; fromPointer indica si fue
 * con ratón/táctil (entonces el campo de texto recupera el foco) o con teclado
 * (el foco se queda en el panel para poder elegir varios seguidos).
 */
function EmojiPicker({ disabled, onSelect }) {
  const [open, setOpen] = useState(false)
  const [categoryId, setCategoryId] = useState(EMOJI_CATEGORIES[0].id)
  const rootRef = useRef(null)
  const toggleRef = useRef(null)
  const panelId = useId()

  const category = EMOJI_CATEGORIES.find((c) => c.id === categoryId)

  // Mientras está abierto: se cierra al pulsar fuera o con Escape (también si el foco
  // está en el campo de texto). Si el foco estaba dentro del panel, vuelve al botón.
  useEffect(() => {
    if (!open) return
    const onPointerDown = (e) => {
      if (!rootRef.current?.contains(e.target)) setOpen(false)
    }
    const onKeyDown = (e) => {
      if (e.key !== 'Escape') return
      if (rootRef.current?.contains(document.activeElement)) toggleRef.current?.focus()
      setOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  // Si se desconecta con el panel abierto, se cierra.
  if (disabled && open) setOpen(false)

  return (
    <div ref={rootRef} className="shrink-0">
      <button
        ref={toggleRef}
        type="button"
        disabled={disabled}
        onClick={() => setOpen((o) => !o)}
        aria-label="Insertar emoji"
        aria-expanded={open}
        aria-controls={panelId}
        className="inline-flex size-10 cursor-pointer items-center justify-center rounded-xl text-zinc-500 transition-colors hover:bg-zinc-200/70 hover:text-zinc-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 disabled:cursor-not-allowed disabled:opacity-50 aria-expanded:bg-zinc-200/70 aria-expanded:text-indigo-600 dark:text-zinc-400 dark:hover:bg-zinc-700/70 dark:hover:text-zinc-200 dark:aria-expanded:bg-zinc-700/70 dark:aria-expanded:text-indigo-400"
      >
        {smileIcon}
      </button>

      {open && (
        <div
          id={panelId}
          role="dialog"
          aria-label="Emojis"
          className="absolute right-0 bottom-full z-20 mb-2 w-[min(20rem,100%)] origin-bottom-right overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-xl shadow-zinc-900/10 dark:border-zinc-700 dark:bg-zinc-900 dark:shadow-black/40"
        >
          <div role="tablist" aria-label="Categorías" className="flex flex-wrap gap-1 border-b border-zinc-200/70 p-1.5 dark:border-zinc-800">
            {EMOJI_CATEGORIES.map((c) => (
              <button
                key={c.id}
                type="button"
                role="tab"
                aria-selected={c.id === categoryId}
                onClick={() => setCategoryId(c.id)}
                className="shrink-0 cursor-pointer rounded-lg px-2.5 py-1 text-xs font-medium text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-800 focus-visible:outline-2 focus-visible:outline-indigo-500 aria-selected:bg-indigo-50 aria-selected:text-indigo-700 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100 dark:aria-selected:bg-indigo-500/15 dark:aria-selected:text-indigo-300"
              >
                {c.label}
              </button>
            ))}
          </div>

          <div role="tabpanel" aria-label={category.label} className="grid max-h-52 grid-cols-8 gap-0.5 overflow-y-auto overscroll-contain p-2">
            {category.emojis.map((emoji) => {
              const hint = EMOTICON_HINTS.get(emoji)
              return (
                <button
                  key={emoji}
                  type="button"
                  onClick={(e) => onSelect(emoji, { fromPointer: e.detail > 0 })}
                  aria-label={hint ? `${emoji} (atajo ${hint})` : emoji}
                  title={hint ? `Atajo: ${hint}` : undefined}
                  className="flex aspect-square cursor-pointer items-center justify-center rounded-lg text-xl leading-none transition-transform hover:scale-110 hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-indigo-500 motion-reduce:transition-none motion-reduce:hover:scale-100 dark:hover:bg-zinc-800"
                >
                  {emoji}
                </button>
              )
            })}
          </div>

          <p className="border-t border-zinc-200/70 px-3 py-2 text-[11px] text-zinc-400 dark:border-zinc-800 dark:text-zinc-500">
            Atajos: <span className="font-mono">:)</span> 🙂 · <span className="font-mono">:D</span> 😃 ·{' '}
            <span className="font-mono">;)</span> 😉 · <span className="font-mono">&lt;3</span> ❤️ · <span className="font-mono">(y)</span> 👍
          </p>
        </div>
      )}
    </div>
  )
}

export default memo(EmojiPicker)
