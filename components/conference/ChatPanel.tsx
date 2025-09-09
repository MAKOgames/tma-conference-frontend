'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Send, Paperclip, Smile } from 'lucide-react'
import { useToast } from '@/components/ui/use-toast'

interface ChatMessage {
  id: string
  userId: string
  username: string
  message: string
  timestamp: Date
  isOwn: boolean
}

interface ChatPanelProps {
  roomId: string
}

export default function ChatPanel({ roomId }: ChatPanelProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [newMessage, setNewMessage] = useState('')
  const { toast } = useToast()

  // Simulate chat messages for now
  useEffect(() => {
    const simulateMessages = () => {
      // Mock messages
      const mockMessages = [
        {
          id: '1',
          userId: 'user1',
          username: 'John Doe',
          message: 'Hello everyone! Welcome to the conference room.',
          timestamp: new Date(),
          isOwn: false
        },
        {
          id: '2',
          userId: 'user2',
          username: 'Jane Smith',
          message: 'Thanks for hosting! Looking forward to the discussion.',
          timestamp: new Date(Date.now() - 60000),
          isOwn: false
        }
      ]
      setMessages(mockMessages)
    }

    simulateMessages()
  }, [])

  const sendMessage = () => {
    if (!newMessage.trim()) {
      toast({
        title: "Empty message",
        description: "Please enter a message to send.",
        variant: "destructive"
      })
      return
    }

    const message = {
      id: Date.now().toString(),
      userId: 'currentUser', // Replace with actual user ID
      username: 'You', // Replace with actual username
      message: newMessage.trim(),
      timestamp: new Date(),
      isOwn: true
    }

    setMessages(prev => [...prev, message])
    setNewMessage('')
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  return (
    <div className="flex flex-col h-full bg-card border rounded-lg">
      {/* Chat Header */}
      <div className="p-3 border-b flex items-center justify-between">
        <h3 className="text-sm font-semibold">Chat</h3>
        <div className="flex items-center gap-1 text-xs text-muted-foreground">
          <span>{messages.length}</span>
          <Send className="h-3 w-3" />
        </div>
      </div>

      {/* Messages Area */}
      <ScrollArea className="flex-1 h-0 p-3">
        <div className="space-y-3">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`
                flex ${message.isOwn ? 'justify-end' : 'justify-start'}
                animate-in slide-in-from-bottom duration-500
              `}
            >
              <div className={`max-w-xs lg:max-w-md p-3 rounded-lg ${
                message.isOwn 
                  ? 'bg-primary text-primary-foreground' 
                  : 'bg-muted'
              }`}>
                <div className="flex items-start space-x-2">
                  {!message.isOwn && (
                    <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center text-primary">
                      <span className="text-xs font-semibold">
                        {message.username.charAt(0).toUpperCase()}
                      </span>
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium mb-1">{message.username}</p>
                    <p className="text-sm break-words">{message.message}</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {message.timestamp.toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ))}
          {messages.length === 0 && (
            <div className="flex items-center justify-center h-full text-muted-foreground">
              <p className="text-sm">No messages yet. Start the conversation!</p>
            </div>
          )}
        </div>
      </ScrollArea>

      {/* Input Area */}
      <div className="p-3 border-t">
        <div className="flex items-center gap-2">
          <Input
            placeholder="Type your message..."
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            className="flex-1 min-h-[40px] resize-none"
            maxLength={500}
          />
          <Button
            onClick={sendMessage}
            disabled={!newMessage.trim()}
            size="sm"
            className="h-10 w-10 p-0"
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
        <p className="text-xs text-muted-foreground mt-1 text-center">
          Messages are public to all room participants
        </p>
      </div>
    </div>
  )
}
