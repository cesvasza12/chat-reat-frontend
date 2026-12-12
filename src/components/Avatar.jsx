import { memo } from 'react'

const PALETTE = [
  'bg-rose-500',
  'bg-amber-500',
  'bg-emerald-500',
  'bg-sky-500',
  'bg-violet-500',
  'bg-pink-500',
  'bg-teal-500',
]

const SIZES = { sm: 'size-8', md: 'size-9' }

// Caché a nivel de módulo (js-cache-function-results): el hash de cada
// nombre se calcula una sola vez aunque aparezca en muchos mensajes.
const colorCache = new Map()

function colorFor(name) {
  let color = colorCache.get(name)
  if (color === undefined) {
    let hash = 0
    for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) | 0
    color = PALETTE[Math.abs(hash) % PALETTE.length]
    colorCache.set(name, color)
  }
  return color
}

function Avatar({ name, size = 'md' }) {
  return (
    <span
      aria-hidden="true"
      className={`${SIZES[size]} ${colorFor(name)} inline-flex shrink-0 select-none items-center justify-center rounded-full text-sm font-semibold uppercase text-white shadow-sm`}
    >
      {name.charAt(0)}
    </span>
  )
}

export default memo(Avatar)
