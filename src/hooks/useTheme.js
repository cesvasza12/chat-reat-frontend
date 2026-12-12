import { useCallback, useEffect, useState } from 'react'

// Deben coincidir con el fondo del body (zinc-100 / zinc-950) y con index.html.
const THEME_COLORS = { light: '#f4f4f5', dark: '#09090b' }

function getInitialTheme() {
  // index.html ya aplicó la clase antes de pintar; la leemos para quedar en sync
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light'
}

export function useTheme() {
  // Inicialización perezosa (rerender-lazy-state-init): se lee el DOM una vez.
  const [theme, setTheme] = useState(getInitialTheme)

  // Sincroniza con sistemas externos (DOM y localStorage): uso legítimo de useEffect.
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLORS[theme])
    try {
      localStorage.setItem('theme', theme)
    } catch {
      /* almacenamiento no disponible */
    }
  }, [theme])

  // Referencia estable: ThemeToggle (memo) no se re-renderiza por esta prop.
  const toggleTheme = useCallback(() => {
    setTheme((t) => (t === 'dark' ? 'light' : 'dark'))
  }, [])

  return { theme, isDark: theme === 'dark', toggleTheme }
}
