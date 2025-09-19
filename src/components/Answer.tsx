'use client'

import { useEffect, useState, useMemo } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeRaw from 'rehype-raw'
import rehypeSanitize from 'rehype-sanitize'

type AnswerProps = {
  markdown: string;
  streaming?: boolean;
  streamingContent?: string;
}

export default function Answer({ markdown, streaming = false, streamingContent = '' }: AnswerProps) {
  const initialContent = useMemo(() => markdown || '', []);
  const [content, setContent] = useState(initialContent)
  
  // Update content when streaming content changes
  useEffect(() => {
    if (streaming && streamingContent) {
      setContent(streamingContent)
    } else if (!streaming && markdown) {
      setContent(markdown)
    }
  }, [streaming, streamingContent, markdown])
  
  if (!content && !streaming) return null
  
  return (
    <div className="prose prose-invert max-w-none">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeRaw, rehypeSanitize]}
        components={{
          // code block rendering
          code: ({ className, children, ...props }: any) => {
            const match = /language-(\w+)/.exec(className || '')
            const isCodeBlock = props.node?.tagName === 'pre'
            return isCodeBlock && match ? (
              <div className="relative">
                <div className="absolute top-0 right-0 text-xs text-gray-400 px-2 py-1">
                  {match[1]}
                </div>
                <pre className={`${className} rounded-md p-4 overflow-auto`}>
                  <code className={className} {...props}>
                    {children}
                  </code>
                </pre>
              </div>
            ) : (
              <code className={`${className} px-1 py-0.5 rounded-sm bg-gray-800`} {...props}>
                {children}
              </code>
            )
          },
          // Improve link rendering
          a: ({ className, children, ...props }: any) => (
            <a 
              className="text-blue-400 hover:underline" 
              target="_blank" 
              rel="noreferrer"
              {...props}
            >
              {children}
            </a>
          )
        }}
      >
        {content}
      </ReactMarkdown>
      {streaming && !streamingContent && (
        <div className="animate-pulse mt-2">▌</div>
      )}
    </div>
  )
}
