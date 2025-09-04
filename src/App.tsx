import { useState, useEffect } from 'react'
import { Routes, Route } from 'react-router-dom'
import ChatInterface from './components/ChatInterface'
import Sidebar from './components/Sidebar'
import DatasetManager from './components/DatasetManager'
import Settings from './components/Settings'
import { ChatSession } from './types'
import { invoke } from '@tauri-apps/api/tauri'

function App() {
  const [chatSessions, setChatSessions] = useState<ChatSession[]>([])
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

  useEffect(() => {
    loadChatSessions()
  }, [])

  const loadChatSessions = async () => {
    try {
      const sessions = await invoke<ChatSession[]>('get_chat_sessions')
      setChatSessions(sessions)
    } catch (error) {
      console.error('Failed to load chat sessions:', error)
    }
  }

  const createNewSession = async () => {
    try {
      const sessionId = await invoke<string>('create_chat_session', {
        title: `Chat ${chatSessions.length + 1}`
      })
      setCurrentSessionId(sessionId)
      await loadChatSessions()
    } catch (error) {
      console.error('Failed to create new session:', error)
    }
  }

  const currentSession = chatSessions.find(s => s.id === currentSessionId)

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar
        sessions={chatSessions}
        currentSessionId={currentSessionId}
        onSessionSelect={setCurrentSessionId}
        onNewSession={createNewSession}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
      />
      
      <div className="flex-1 flex">
        <main className="flex-1">
          <Routes>
            <Route 
              path="/" 
              element={
                <ChatInterface 
                  session={currentSession}
                  onSessionUpdate={loadChatSessions}
                />
              } 
            />
            <Route path="/settings" element={<Settings />} />
          </Routes>
        </main>
        
        <DatasetManager />
      </div>
    </div>
  )
}

export default App