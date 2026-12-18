// Datos de emojis y conversión de emoticonos de texto (":)" → 😊).
// Módulo puro, sin React, para poder reutilizarlo y probarlo por separado.

export const EMOJI_CATEGORIES = [
  {
    id: 'caras',
    label: 'Caras',
    emojis: ['😀', '😃', '😄', '😁', '😆', '😅', '😂', '🤣', '😊', '😇', '🙂', '😉', '😍', '🥰', '😘', '😋', '😛', '😜', '🤪', '😎', '🤩', '🥳', '😏', '😐', '😕', '😞', '😢', '😭', '😠', '😡', '😮', '😱', '🤔', '🤗', '😴', '🙄'],
  },
  {
    id: 'gestos',
    label: 'Gestos',
    emojis: ['👍', '👎', '👌', '✌️', '🤞', '🤟', '🤘', '👋', '🙌', '👏', '🙏', '🤝', '💪', '👀', '🫶', '☝️', '👉', '👈', '✋', '🤙'],
  },
  {
    id: 'corazones',
    label: 'Corazones',
    emojis: ['❤️', '🧡', '💛', '💚', '💙', '💜', '🖤', '🤍', '💔', '💕', '💖', '💯', '✨', '🔥', '⭐', '🎉'],
  },
  {
    id: 'animales',
    label: 'Animales',
    emojis: ['🐶', '🐱', '🐭', '🐰', '🦊', '🐻', '🐼', '🐨', '🐯', '🦁', '🐮', '🐷', '🐸', '🐵', '🐔', '🐧', '🐦', '🦄', '🐝', '🦋'],
  },
  {
    id: 'comida',
    label: 'Comida',
    emojis: ['🍎', '🍊', '🍌', '🍉', '🍓', '🍒', '🍕', '🍔', '🍟', '🌮', '🍣', '🍩', '🍪', '🎂', '🍫', '☕', '🍺', '🍷'],
  },
  {
    id: 'objetos',
    label: 'Objetos',
    emojis: ['💻', '📱', '⌚', '📷', '🎧', '🎮', '⚽', '🏀', '🎸', '📚', '✏️', '💡', '🔑', '🎁', '🚀', '✈️', '🏠', '⏰'],
  },
]

// Combinaciones de símbolos → emoji. Las variantes con nariz ("-") también cuentan.
export const EMOTICONS = {
  ':)': '🙂',
  ':-)': '🙂',
  ':D': '😃',
  ':-D': '😃',
  'xD': '😆',
  'XD': '😆',
  ";)": '😉',
  ';-)': '😉',
  ':(': '😞',
  ':-(': '😞',
  ":'(": '😢',
  ':P': '😛',
  ':p': '😛',
  ':-P': '😛',
  ':O': '😮',
  ':o': '😮',
  ':-O': '😮',
  ':|': '😐',
  ':/': '😕',
  ':-/': '😕',
  ':*': '😘',
  'B)': '😎',
  'B-)': '😎',
  'O:)': '😇',
  '>:(': '😠',
  '<3': '❤️',
  '</3': '💔',
  '(y)': '👍',
  '(n)': '👎',
}

// Emoji → primer atajo que lo produce, para mostrarlo como pista en el selector.
export const EMOTICON_HINTS = Object.entries(EMOTICONS).reduce((hints, [code, emoji]) => {
  if (!hints.has(emoji)) hints.set(emoji, code)
  return hints
}, new Map())

const escapeRegExp = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

// Los atajos más largos primero, para que ":-)" gane a ":)" y "</3" a "<3".
const alternatives = Object.keys(EMOTICONS)
  .sort((a, b) => b.length - a.length)
  .map(escapeRegExp)
  .join('|')

// Solo se convierte un atajo "suelto": precedido por inicio o espacio y seguido de un
// espacio (mientras se escribe) o del final del texto (al enviar). Así "http://x" o
// "a:b" no se tocan, y ":" no se convierte antes de que el usuario termine ":D".
const LIVE_PATTERN = new RegExp(`(?<=^|\\s)(?:${alternatives})(?=\\s)`, 'g')
const FINAL_PATTERN = new RegExp(`(?<=^|\\s)(?:${alternatives})(?=\\s|$)`, 'g')

/**
 * Sustituye emoticonos por emojis.
 * @param {string} text
 * @param {{ final?: boolean, caret?: number }} [options]
 *   final: convierte también un atajo al final del texto (usar al enviar).
 *   caret: posición del cursor; se devuelve ajustada a los cambios de longitud.
 * @returns {{ text: string, caret: number }}
 */
export function convertEmoticons(text, { final = false, caret = text.length } = {}) {
  let shift = 0
  const converted = text.replace(final ? FINAL_PATTERN : LIVE_PATTERN, (match, offset) => {
    const emoji = EMOTICONS[match]
    if (offset + match.length <= caret) shift += emoji.length - match.length
    return emoji
  })
  return { text: converted, caret: caret + shift }
}
