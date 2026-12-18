import Header from './components/Header'
import MessageList from './components/MessageList'
import MessageInput from './components/MessageInput'
import TypingIndicator from './components/TypingIndicator'
import { useTheme } from './hooks/useTheme'
import { useChat } from './hooks/useChat'

export default function App() {
  const { isDark, toggleTheme } = useTheme()
  const {
    status,
    isConnected,
    username,
    messages,
    events,
    typingUsers,
    onlineCount,
    error,
    connect,
    disconnect,
    sendMessage,
    notifyTyping,
    clearError,
  } = useChat()

  return (
    <div className="flex h-dvh justify-center sm:p-6">
      <main className="flex w-full max-w-3xl flex-col overflow-hidden bg-white/90 shadow-xl shadow-zinc-900/5 ring-1 ring-zinc-200/70 backdrop-blur transition-colors duration-300 motion-reduce:transition-none sm:rounded-3xl dark:bg-zinc-900/90 dark:shadow-black/30 dark:ring-zinc-800">
        <Header
          isDark={isDark}
          onToggleTheme={toggleTheme}
          status={status}
          username={username}
          onlineCount={onlineCount}
          error={error}
          onConnect={connect}
          onDisconnect={disconnect}
          onClearError={clearError}
        />
        <MessageList messages={messages} events={events} currentUser={isConnected ? username : null} />
        <TypingIndicator users={typingUsers} />
        <MessageInput disabled={!isConnected} onSend={sendMessage} onTyping={notifyTyping} />
      </main>
    </div>
  )
}
