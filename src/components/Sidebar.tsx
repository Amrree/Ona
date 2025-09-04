import React from 'react'
import { Link, useLocation } from 'react-router-dom'
import { MessageSquare, Plus, Settings, ChevronLeft, ChevronRight } from 'lucide-react'
import { ChatSession } from '../types'

interface SidebarProps {
  sessions: ChatSession[]
  currentSessionId: string | null
  onSessionSelect: (sessionId: string) => void
  onNewSession: () => void
  collapsed: boolean
  onToggleCollapse: () => void
}

const Sidebar: React.FC<SidebarProps> = ({
  sessions,
  currentSessionId,
  onSessionSelect,
  onNewSession,
  collapsed,
  onToggleCollapse
}) => {
  const location = useLocation()

  return (
    <div className={`bg-gray-900 text-white transition-all duration-300 ${
      collapsed ? 'w-16' : 'w-64'
    }`}>
      <div className="p-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          {!collapsed && (
            <h1 className="text-xl font-bold">MedAI Assistant</h1>
          )}
          <button
            onClick={onToggleCollapse}
            className="p-1 hover:bg-gray-800 rounded transition-colors"
          >
            {collapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
          </button>
        </div>

        {/* New Chat Button */}
        <button
          onClick={onNewSession}
          className={`w-full flex items-center space-x-2 p-3 bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors mb-4 ${
            collapsed ? 'justify-center' : ''
          }`}
        >
          <Plus size={20} />
          {!collapsed && <span>New Chat</span>}
        </button>

        {/* Navigation */}
        <nav className="space-y-2 mb-6">
          <Link
            to="/"
            className={`flex items-center space-x-2 p-3 rounded-lg transition-colors ${
              location.pathname === '/' ? 'bg-gray-800' : 'hover:bg-gray-800'
            } ${collapsed ? 'justify-center' : ''}`}
          >
            <MessageSquare size={20} />
            {!collapsed && <span>Chat</span>}
          </Link>
          <Link
            to="/settings"
            className={`flex items-center space-x-2 p-3 rounded-lg transition-colors ${
              location.pathname === '/settings' ? 'bg-gray-800' : 'hover:bg-gray-800'
            } ${collapsed ? 'justify-center' : ''}`}
          >
            <Settings size={20} />
            {!collapsed && <span>Settings</span>}
          </Link>
        </nav>

        {/* Chat Sessions */}
        {!collapsed && (
          <div>
            <h3 className="text-sm font-medium text-gray-400 mb-2">Recent Chats</h3>
            <div className="space-y-1 max-h-96 overflow-y-auto">
              {sessions.map((session) => (
                <button
                  key={session.id}
                  onClick={() => onSessionSelect(session.id)}
                  className={`w-full text-left p-2 rounded-lg transition-colors truncate ${
                    currentSessionId === session.id
                      ? 'bg-gray-800 text-white'
                      : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                  }`}
                >
                  <div className="truncate">{session.title}</div>
                  <div className="text-xs text-gray-500">
                    {new Date(session.created_at * 1000).toLocaleDateString()}
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default Sidebar