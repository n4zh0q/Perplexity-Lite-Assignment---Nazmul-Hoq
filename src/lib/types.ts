export type SearchResult = {
  title: string
  url: string
  snippet?: string
  source?: string
  favicon?: string
  publisher?: string
  publishDate?: string
  qualityScore?: number
}

export type SourceDoc = {
  id: number
  url: string
  title: string
  text: string
  favicon?: string
  publisher?: string
  publishDate?: string
  contentPreview?: string
  qualityScore?: number
}

export type SourceInfo = {
  id: number
  title: string
  url: string
  snippet?: string
  favicon?: string
  publisher?: string
  publishDate?: string
  contentPreview?: string
  qualityScore?: number
}

export type AskResponse = {
  answerMarkdown: string
  sources: SourceInfo[]
  search: SearchResult[]
}

// Streaming event types
export type MetadataEvent = {
  sources: SourceInfo[]
  search: SearchResult[]
}

export type TokenEvent = {
  content: string
}

export type ErrorEvent = {
  error: string
}

export type ConversationMessage = {
  id: string
  type: 'question' | 'answer'
  content: string
  timestamp: number
}

export type Conversation = {
  id: string
  messages: ConversationMessage[]
  sources?: SourceInfo[]
  search?: SearchResult[]
  createdAt: number
  updatedAt: number
}
