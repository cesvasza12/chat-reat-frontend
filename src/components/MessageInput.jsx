import { memo, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { convertEmoticons } from '../data/emojis'
import EmojiPicker from './EmojiPicker'
import { sendIcon } from './icons'

function MessageInput({ disabled, onSend, onTyping }) {
  const [text, setText] = useState('')
  const inputRef = useRef(null)
  // Posición del cursor a restaurar tras cambiar el texto desde código
  // (conversión de emoticonos o emoji insertado); si no, React lo mandaría al final.
  const pendingCaretRef = useRef(null)
  const canSend = !disabled && text.trim().length > 0

  // Al conectarse, lleva el foco al campo. Solo con puntero fino (escritorio):
  // en móvil abriría el teclado sin que el usuario lo pida.
  useEffect(() => {
    if (!disabled && window.matchMedia('(pointer: fine)').matches) {
      inputRef.current?.focus()
    }
  }, [disabled])

  useLayoutEffect(() => {
    const caret = pendingCaretRef.current
    if (caret == null) return
    pendingCaretRef.current = null
    inputRef.current?.setSelectionRange(caret, caret)
  }, [text])

  // Aplica el nuevo texto, avisa de "está escribiendo" y deja el cursor donde toca.
  const updateText = useCallback(
    (value, caret) => {
      pendingCaretRef.current = caret
      setText(value)
      onTyping?.(value) // "está escribiendo…": se limita dentro de useChat
    },
    [onTyping],
  )

  const handleChange = (e) => {
    const { value, selectionStart } = e.target
    const converted = convertEmoticons(value, { caret: selectionStart ?? value.length })
    updateText(converted.text, converted.text === value ? null : converted.caret)
  }

  // Inserta el emoji donde está el cursor (o sustituye la selección).
  const insertEmoji = useCallback(
    (emoji, { fromPointer }) => {
      const input = inputRef.current
      if (!input) return
      const { value } = input
      const start = input.selectionStart ?? value.length
      const end = input.selectionEnd ?? value.length
      const next = value.slice(0, start) + emoji + value.slice(end)
      if (next.length > input.maxLength) return
      updateText(next, start + emoji.length)
      // Con ratón o táctil se vuelve al campo para seguir escribiendo; con teclado
      // el foco se queda en el panel para poder elegir varios emojis seguidos.
      if (fromPointer) input.focus()
    },
    [updateText],
  )

  // Enter envía gracias al submit nativo del <form>; un atajo al final (":)") se
  // convierte también aquí, porque aún no le ha seguido ningún espacio.
  const handleSubmit = (e) => {
    e.preventDefault()
    if (!canSend) return
    if (onSend(convertEmoticons(text, { final: true }).text)) setText('')
    inputRef.current?.focus()
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="border-t border-zinc-200/70 px-3 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:p-4 dark:border-zinc-800"
    >
      <div className="relative flex items-center gap-1 rounded-2xl border border-zinc-200 bg-zinc-50 p-1.5 pl-4 shadow-sm transition focus-within:border-indigo-400 focus-within:ring-4 focus-within:ring-indigo-500/15 dark:border-zinc-700 dark:bg-zinc-800/60">
        <label htmlFor="message" className="sr-only">
          Mensaje
        </label>
        <input
          id="message"
          name="message"
          ref={inputRef}
          value={text}
          onChange={handleChange}
          disabled={disabled}
          placeholder={disabled ? 'Conéctate para escribir…' : 'Escribe un mensaje…'}
          autoComplete="off"
          enterKeyHint="send"
          maxLength={1000}
          className="h-10 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-zinc-400 disabled:cursor-not-allowed dark:placeholder:text-zinc-500"
        />
        <EmojiPicker disabled={disabled} onSelect={insertEmoji} />
        <button
          type="submit"
          disabled={!canSend}
          aria-label="Enviar"
          className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-2 rounded-xl bg-indigo-600 px-4 text-sm font-medium text-white shadow-sm transition-colors hover:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <span className="hidden sm:inline" aria-hidden="true">
            Enviar
          </span>
          {sendIcon}
        </button>
      </div>
      <p className="mt-2 hidden px-2 text-xs text-zinc-400 sm:block dark:text-zinc-500">
        Pulsa{' '}
        <kbd className="rounded-md border border-zinc-200 bg-white px-1.5 py-0.5 font-sans text-[11px] dark:border-zinc-700 dark:bg-zinc-800">
          Enter
        </kbd>{' '}
        para enviar · escribe <span className="font-mono">:)</span> o <span className="font-mono">&lt;3</span> seguido de un espacio para
        convertirlo en emoji
      </p>
    </form>
  )
}

export default memo(MessageInput)
