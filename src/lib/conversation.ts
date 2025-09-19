import { Conversation, ConversationMessage } from './types';

/**
 * Generate a unique ID for messages and conversations
 */
export function generateId(): string {
  return Math.random().toString(36).substring(2, 15) + 
         Math.random().toString(36).substring(2, 15);
}

/**
 * Create a new conversation with an initial question
 */
export function createNewConversation(question: string): Conversation {
  const now = Date.now();
  
  return {
    id: generateId(),
    messages: [
      {
        id: generateId(),
        type: 'question',
        content: question,
        timestamp: now
      }
    ],
    createdAt: now,
    updatedAt: now
  };
}

/**
 * Add a question to an existing conversation
 */
export function addQuestion(conversation: Conversation, question: string): Conversation {
  const now = Date.now();
  
  return {
    ...conversation,
    messages: [
      ...conversation.messages,
      {
        id: generateId(),
        type: 'question',
        content: question,
        timestamp: now
      }
    ],
    updatedAt: now
  };
}

/**
 * Add an answer to an existing conversation
 */
export function addAnswer(conversation: Conversation, answer: string): Conversation {
  const now = Date.now();
  
  return {
    ...conversation,
    messages: [
      ...conversation.messages,
      {
        id: generateId(),
        type: 'answer',
        content: answer,
        timestamp: now
      }
    ],
    updatedAt: now
  };
}

/**
 * Get the last question from a conversation
 */
export function getLastQuestion(conversation: Conversation): ConversationMessage | undefined {
  // Find the last question message
  for (let i = conversation.messages.length - 1; i >= 0; i--) {
    if (conversation.messages[i].type === 'question') {
      return conversation.messages[i];
    }
  }
  return undefined;
}

/**
 * Get conversation context (previous messages) for follow-up questions
 */
export function getConversationContext(conversation: Conversation): string {
  // Get the last few messages for context (limit to avoid token explosion)
  const contextMessages = conversation.messages.slice(-6);
  
  return contextMessages
    .map(msg => {
      if (msg.type === 'question') {
        return `User: ${msg.content}`;
      } else {
        // Truncate long answers in the context
        const truncatedContent = msg.content.length > 500 
          ? msg.content.substring(0, 500) + '...' 
          : msg.content;
        return `Assistant: ${truncatedContent}`;
      }
    })
    .join('\n\n');
}
