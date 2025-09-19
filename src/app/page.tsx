'use client'

import { useCallback, useEffect, useState } from 'react'
import SearchBar from '@/components/SearchBar'
import Answer from '@/components/Answer'
import { ResultCard } from '@/components/ResultCard'
import { SourceCard } from '@/components/SourceCard'
import type { 
  AskResponse, 
  MetadataEvent, 
  TokenEvent, 
  ErrorEvent, 
  SourceInfo,
  Conversation
} from '@/lib/types'
import { 
  createNewConversation, 
  addQuestion, 
  addAnswer, 
  getConversationContext 
} from '@/lib/conversation'

export default function HomePage() {
  const [loading, setLoading] = useState(false)
  const [data, setData] = useState<AskResponse | null>(null)
  const [streaming, setStreaming] = useState(false)
  const [streamingContent, setStreamingContent] = useState('')
  const [sources, setSources] = useState<SourceInfo[]>([])
  const [searchResults, setSearchResults] = useState<any[]>([])
  
  // Conversation state
  const [currentConversation, setCurrentConversation] = useState<Conversation | null>(null)
  const [isFollowUpQuestion, setIsFollowUpQuestion] = useState(false)

  // Read query from URL and handle direct searches
  const [q, setQ] = useState('')
  
  // Start a new search session
  const startNewSession = useCallback((query: string) => {
    // Create a new conversation
    const newConversation = createNewConversation(query);
    setCurrentConversation(newConversation);
    setIsFollowUpQuestion(false);
    
    // Reset UI state
    setData(null);
    setStreaming(false);
    setStreamingContent('');
    setSources([]);
    setSearchResults([]);
    
    return newConversation;
  }, []);
  
  // Handle search function 
  const handleSearch = useCallback(async (query: string, isFollowUp = false) => {
    if (!query) return
    
    // Update state
    setQ(query)
    setLoading(true)
    
    // Determine if this is a new conversation or follow-up
    let conversation = currentConversation;
    if (!isFollowUp || !conversation) {
      conversation = startNewSession(query);
    } else {
      // Add the follow-up question to the current conversation
      conversation = addQuestion(conversation, query);
      setCurrentConversation(conversation);
    }
    
    // Get conversation context for follow-up questions
    const conversationContext = isFollowUp ? getConversationContext(conversation) : undefined;
    
    try {
      console.log('Searching for:', query, isFollowUp ? '(follow-up)' : '(new session)')
      
      // Use streaming by default
      const useStreaming = true
      
      if (useStreaming) {
        setStreaming(true)
        
        // Create EventSource for SSE
        const res = await fetch('/api/ask', { 
          method: 'POST', 
          headers: { 'Content-Type': 'application/json' }, 
          body: JSON.stringify({ 
            query, 
            stream: true,
            conversationContext
          })
        })
        
        // Check if response is ok
        if (!res.ok) throw new Error('Failed to fetch')
        
        // Get the reader from the response body
        const reader = res.body?.getReader()
        if (!reader) throw new Error('No reader available')
        
        // Create a text decoder
        const decoder = new TextDecoder()
        
        // Process the stream
        while (true) {
          const { done, value } = await reader.read()
          if (done) break
          
          // Decode the chunk
          const chunk = decoder.decode(value, { stream: true })
          
          // Process each SSE message
          const messages = chunk.split('\n\n').filter(Boolean)
          for (const message of messages) {
            const lines = message.split('\n')
            const eventLine = lines.find(line => line.startsWith('event: '))
            const dataLine = lines.find(line => line.startsWith('data: '))
            
            if (!eventLine || !dataLine) continue
            
            const eventType = eventLine.slice(7) // Remove "event: "
            const data = dataLine.slice(6) // Remove "data: "
            
            try {
              // Only parse when data is JSON
              const parsedData = data ? JSON.parse(data) : null
              
              // Handle different event types
              switch (eventType) {
                case 'metadata':
                  const metadataEvent = parsedData as MetadataEvent
                  setSources(metadataEvent.sources)
                  setSearchResults(metadataEvent.search)
                  break
                  
                case 'token':
                  const tokenEvent = parsedData as TokenEvent
                  setStreamingContent(prev => prev + tokenEvent.content)
                  break
                  
                case 'error':
                  const errorEvent = parsedData as ErrorEvent
                  console.error('Streaming error:', errorEvent.error)
                  break
                case 'parsed': {
                  // Structured output available at end of stream
                  // You may store it if needed in state for further use
                  break
                }
                  
                case 'done':
                  // Streaming completed
                  setLoading(false)
                  
                  // Update conversation with answer
                  if (conversation && streamingContent) {
                    const updatedConversation = addAnswer(conversation, streamingContent);
                    setCurrentConversation(updatedConversation);
                  }
                  break
              }
            } catch (e) {
              console.error('Failed to parse SSE data:', e)
            }
          }
        }
        
        // Persist simple history
        if (typeof window !== 'undefined') {
          const key = 'plite:history'
          const hist = JSON.parse(localStorage.getItem(key) || '[]')
          hist.unshift({ q: query, t: Date.now() })
          localStorage.setItem(key, JSON.stringify(hist.slice(0, 20)))
        }
        
      } else {
        // Fallback to non-streaming
        const res = await fetch('/api/ask', { 
          method: 'POST', 
          headers: { 'Content-Type': 'application/json' }, 
          body: JSON.stringify({ 
            query, 
            stream: false,
            conversationContext 
          }) 
        })
        const json = await res.json()
        setData(json)
        
        // Update conversation with answer
        if (conversation && json.answerMarkdown) {
          const updatedConversation = addAnswer(conversation, json.answerMarkdown);
          setCurrentConversation(updatedConversation);
        }
        
        // Persist simple history
        if (typeof window !== 'undefined') {
          const key = 'plite:history'
          const hist = JSON.parse(localStorage.getItem(key) || '[]')
          hist.unshift({ q: query, t: Date.now() })
          localStorage.setItem(key, JSON.stringify(hist.slice(0, 20)))
        }
      }
    } catch (e) {
      console.error(e)
      setStreaming(false)
    } finally {
      setLoading(false)
    }
  }, [])
  
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const searchParams = new URLSearchParams(window.location.search)
      const queryParam = searchParams.get('q') || ''
      setQ(queryParam)
    }
  }, [])

  return (
    <div className="space-y-6">
      <SearchBar onSearch={handleSearch} />

      {!q && <p className="text-white/60">Type a question and press Enter.</p>}

      {loading && !streaming && (
        <div className="grid md:grid-cols-2 gap-4">
          <div className="card p-6 animate-pulse h-64" />
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="card p-4 h-28 animate-pulse" />
            ))}
          </div>
        </div>
      )}


      {(data || streaming) && (
        <div className="grid md:grid-cols-2 gap-6">
          <div className="card p-6">
            <h2 className="text-lg font-semibold mb-4">Answer</h2>
            {streaming ? (
              <Answer 
                markdown="" 
                streaming={true} 
                streamingContent={streamingContent} 
              />
            ) : (
              data && <Answer markdown={data.answerMarkdown} />
            )}
            
            {/* Follow-up UI */}
            {!loading && (streaming || data) && (
              <div className="mt-6 space-y-3">
                <div className="flex justify-between items-center">
                  <h3 className="text-sm font-medium text-white/80">Follow-up questions</h3>
                  <button 
                    onClick={() => {
                      // Start a new session
                      setCurrentConversation(null);
                      setIsFollowUpQuestion(false);
                      setQ('');
                      setData(null);
                      setStreaming(false);
                      setStreamingContent('');
                      setSources([]);
                      setSearchResults([]);
                    }}
                    className="text-xs px-2 py-1 bg-gray-700 hover:bg-gray-600 rounded-md"
                  >
                    New Session
                  </button>
                </div>
                
                <div className="flex gap-2">
                  <input
                    className="input flex-1 text-sm py-2"
                    placeholder="Ask a follow-up question..."
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && q.trim()) {
                        handleSearch(q.trim(), true);
                      }
                    }}
                  />
                  <button 
                    className="btn py-2" 
                    onClick={() => q.trim() && handleSearch(q.trim(), true)}
                  >
                    Ask
                  </button>
                </div>
                
                {/* Conversation history preview */}
                {currentConversation && currentConversation.messages.length > 1 && (
                  <div className="text-xs text-white/60 mt-2">
                    <div className="font-medium mb-1">Conversation history:</div>
                    <div className="space-y-1 max-h-32 overflow-y-auto">
                      {currentConversation.messages.slice(0, -1).map((msg, idx) => (
                        <div key={msg.id} className={`${msg.type === 'question' ? 'text-blue-400' : 'text-white/80'}`}>
                          {msg.type === 'question' ? '❓ ' : '💬 '}
                          {msg.content.length > 60 ? msg.content.substring(0, 60) + '...' : msg.content}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="space-y-4">
            <h2 className="text-lg font-semibold">Sources</h2>
            {streaming ? (
              sources.map((source) => (
                <SourceCard key={source.id} source={source} />
              ))
            ) : (
              data?.sources.map((source) => (
                <SourceCard key={source.id} source={source} />
              ))
            )}

            <h3 className="text-base font-semibold mt-6">Top search hits</h3>
            {streaming ? (
              searchResults.slice(0, 10).map((r, i) => (
                <ResultCard key={r.url + i} r={r} idx={i} />
              ))
            ) : (
              data?.search.slice(0, 10).map((r, i) => (
                <ResultCard key={r.url + i} r={r} idx={i} />
              ))
            )}
          </div>
        </div>
      )}
    </div>
  )
}
