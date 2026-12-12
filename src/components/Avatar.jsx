const PALETTE = [
  'bg-rose-500',
  'bg-amber-500',
  'bg-emerald-500',
  'bg-sky-500',
  'bg-violet-500',
  'bg-pink-500',
  'bg-teal-500',
]

function colorFor(name) {
  let hash = 0
  for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) | 0
  return PALETTE[Math.abs(hash) % PALETTE.length]
}

export default function Avatar({ name, size = 'md' }) {
  const sizes = size === 'sm' ? 'size-8 text-sm' : 'size-9 text-sm'
  return (
    <span
      aria-hidden="true"
      className={`${sizes} ${colorFor(name)} inline-flex shrink-0 select-none items-center justify-center rounded-full font-semibold uppercase text-white shadow-sm`}
    >
      {name.charAt(0)}
    </span>
  )
}
