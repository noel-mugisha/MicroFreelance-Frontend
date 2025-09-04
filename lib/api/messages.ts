import { authService } from "@/lib/auth"

export interface Message {
  id: number
  taskId: number
  sender: string
  content: string
  createdAt: string
}

export interface SendMessageRequest {
  content: string
}

class MessageService {
  async getMessagesForTask(taskId: number): Promise<Message[]> {
    try {
      const response = await authService.authenticatedFetch(`/api/tasks/${taskId}/messages`)
      if (response.ok) {
        return await response.json()
      }
      throw new Error("Failed to fetch messages")
    } catch (error) {
      console.error("Error fetching messages:", error)
      return []
    }
  }

  async sendMessage(taskId: number, content: string): Promise<{ success: boolean; error?: string }> {
    try {
      const response = await authService.authenticatedFetch(`/api/tasks/${taskId}/messages`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ content }),
      })

      if (response.ok) {
        return { success: true }
      } else {
        const data = await response.json()
        return { success: false, error: data.error || "Failed to send message" }
      }
    } catch (error) {
      return { success: false, error: "Network error" }
    }
  }
}

export const messageService = new MessageService()
