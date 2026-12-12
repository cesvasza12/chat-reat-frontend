import Header from './components/Header'
import MessageList from './components/MessageList'
import MessageInput from './components/MessageInput'
import { useTheme } from './hooks/useTheme'
import { useChat } from './hooks/useChat'

export default function App() {
  const { isDark, toggleTheme } = useTheme()
  const { status, isConnected, username, messages, connect, disconnect, sendMessage } = useChat()

  return (
    <div className="flex h-dvh justify-center sm:p-6">
      <main className="flex w-full max-w-3xl flex-col overflow-hidden bg-white/90 shadow-xl shadow-zinc-900/5 ring-1 ring-zinc-200/70 backdrop-blur transition-colors duration-300 motion-reduce:transition-none sm:rounded-3xl dark:bg-zinc-900/90 dark:shadow-black/30 dark:ring-zinc-800">
        <Header
          isDark={isDark}
          onToggleTheme={toggleTheme}
          status={status}
          username={username}
          onConnect={connect}
          onDisconnect={disconnect}
        />
        <MessageList messages={messages} currentUser={isConnected ? username : null} />
        <MessageInput disabled={!isConnected} onSend={sendMessage} />
      </main>
    </div>
  )
}
