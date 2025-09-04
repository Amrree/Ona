export interface ChatMessage {
  id: string
  content: string
  role: 'user' | 'assistant'
  timestamp: number
}

export interface ChatSession {
  id: string
  title: string
  messages: ChatMessage[]
  created_at: number
}

export interface DatasetModule {
  name: string
  description: string
  enabled: boolean
  size: string
  price?: number
}

export interface AISettings {
  temperature: number
  maxTokens: number
  systemPrompt: string
}