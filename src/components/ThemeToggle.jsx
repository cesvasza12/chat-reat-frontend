import { memo } from 'react'
import { moonIcon, sunIcon } from './icons'

function ThemeToggle({ isDark, onToggle }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      aria-label="Tema oscuro"
      title={isDark ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'}
      onClick={onToggle}
      className="relative inline-flex h-8 w-14 shrink-0 cursor-pointer items-center rounded-full bg-zinc-200 p-1 shadow-inner transition-colors duration-300 hover:bg-zinc-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 motion-reduce:transition-none dark:bg-zinc-700 dark:hover:bg-zinc-600"
    >
      <span
        className={`flex size-6 items-center justify-center rounded-full bg-white text-amber-500 shadow-sm transition-transform duration-300 motion-reduce:transition-none dark:bg-zinc-900 dark:text-indigo-300 ${
          isDark ? 'translate-x-6' : 'translate-x-0'
        }`}
      >
        {isDark ? moonIcon : sunIcon}
      </span>
    </button>
  )
}

export default memo(ThemeToggle)
