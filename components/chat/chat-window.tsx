"use client"

import { useEffect, useRef, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { MessageBubble } from "./message-bubble"
import { ChatInput } from "./chat-input"
import { useWebSocket } from "@/lib/websocket"
import { messageService } from "@/lib/api/messages"
import { useAuth } from "@/hooks/use-auth"
import { MessageSquare, Wifi, WifiOff, Loader2 } from "lucide-react"

interface ChatWindowProps {
  taskId: number
  taskTitle: string
}

export function ChatWindow({ taskId, taskTitle }: ChatWindowProps) {
  const { user } = useAuth()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const { messages, isConnected, sendMessage, setMessages } = useWebSocket(taskId, user?.username || "")

  useEffect(() => {
    loadMessages()
  }, [taskId])

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const loadMessages = async () => {
    setLoading(true)
    setError("")
    try {
      const fetchedMessages = await messageService.getMessagesForTask(taskId)
      setMessages(fetchedMessages)
    } catch (err) {
      setError("Failed to load messages")
    }
    setLoading(false)
  }

  const handleSendMessage = async (content: string) => {
    if (!user) return

    // Send via WebSocket for real-time delivery
    sendMessage(content)

    // Also send via API for persistence
    const result = await messageService.sendMessage(taskId, content)
    if (!result.success) {
      setError(result.error || "Failed to send message")
    }
  }

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  if (!user) return null

  return (
    <Card className="h-[600px] flex flex-col">
      <CardHeader className="flex-shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <MessageSquare className="h-5 w-5" />
            <CardTitle className="text-lg">Project Chat</CardTitle>
          </div>
          <div className="flex items-center space-x-2">
            <Badge variant="outline" className="text-xs">
              {taskTitle}
            </Badge>
            <Badge variant={isConnected ? "default" : "destructive"} className="text-xs">
              {isConnected ? (
                <>
                  <Wifi className="mr-1 h-3 w-3" />
                  Connected
                </>
              ) : (
                <>
                  <WifiOff className="mr-1 h-3 w-3" />
                  Disconnected
                </>
              )}
            </Badge>
          </div>
        </div>
      </CardHeader>

      <CardContent className="flex-1 flex flex-col p-0">
        {error && (
          <Alert variant="destructive" className="m-4">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin" />
            </div>
          ) : messages.length > 0 ? (
            <>
              {messages.map((message) => (
                <MessageBubble key={message.id} message={message} isOwnMessage={message.sender === user.username} />
              ))}
              <div ref={messagesEndRef} />
            </>
          ) : (
            <div className="text-center py-8">
              <div className="mx-auto h-12 w-12 bg-muted rounded-full flex items-center justify-center mb-4">
                <MessageSquare className="h-6 w-6 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-medium mb-2">No messages yet</h3>
              <p className="text-muted-foreground">Start the conversation by sending the first message.</p>
            </div>
          )}
        </div>

        {/* Chat Input */}
        <ChatInput onSendMessage={handleSendMessage} disabled={!isConnected} />
      </CardContent>
    </Card>
  )
}
