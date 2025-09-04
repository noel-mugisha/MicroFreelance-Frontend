"use client"

import { useEffect, useRef, useState } from "react"
import type { Message } from "@/lib/api/messages"
import { authService } from "@/lib/auth"

interface WebSocketMessage {
  taskId: number
  sender: string
  content: string
}

export function useWebSocket(taskId: number, username: string) {
  const [messages, setMessages] = useState<Message[]>([])
  const [isConnected, setIsConnected] = useState(false)
  const wsRef = useRef<WebSocket | null>(null)

  useEffect(() => {
    const connectWebSocket = () => {
      try {
        const token = authService.getToken()
        if (!token) {
          console.error("No authentication token available")
          return
        }

        // Connect to the WebSocket endpoint with authentication
        const wsUrl = `${process.env.NEXT_PUBLIC_WS_URL || "ws://localhost:8080"}/ws/tasks/${taskId}?token=${token}`
        const ws = new WebSocket(wsUrl)
        wsRef.current = ws

        ws.onopen = () => {
          setIsConnected(true)
        }

        ws.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data)
            const newMessage: Message = {
              id: data.id || Date.now(),
              taskId: data.taskId,
              sender: data.sender,
              content: data.content,
              createdAt: data.createdAt || new Date().toISOString(),
            }
            setMessages((prev) => [...prev, newMessage])
          } catch (error) {
            console.error("Error parsing WebSocket message:", error)
          }
        }

        ws.onclose = () => {
          setIsConnected(false)
          // Attempt to reconnect after 3 seconds
          setTimeout(connectWebSocket, 3000)
        }

        ws.onerror = (error) => {
          console.error("WebSocket error:", error)
          setIsConnected(false)
        }
      } catch (error) {
        console.error("WebSocket connection failed:", error)
        setIsConnected(false)
      }
    }

    connectWebSocket()

    return () => {
      if (wsRef.current) {
        wsRef.current.close()
      }
      setIsConnected(false)
    }
  }, [taskId])

  const sendMessage = (content: string) => {
    if (isConnected && wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      const message: WebSocketMessage = {
        taskId,
        sender: username,
        content,
      }

      wsRef.current.send(JSON.stringify(message))
    } else {
      console.error("WebSocket is not connected")
    }
  }

  const addMessage = (message: Message) => {
    setMessages((prev) => [...prev, message])
  }

  return {
    messages,
    isConnected,
    sendMessage,
    addMessage,
    setMessages,
  }
}
