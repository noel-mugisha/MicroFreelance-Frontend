import { authService } from "@/lib/auth"

export interface Task {
  id: number
  title: string
  description: string
  budget: number
  status: "OPEN" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED"
  createdByClient: number
}

export interface CreateTaskRequest {
  title: string
  description: string
  budget: number
}

export interface UpdateTaskRequest {
  title?: string
  description?: string
  budget?: number
  status?: string
}

class TaskService {
  async getTasks(): Promise<Task[]> {
    try {
      const response = await authService.authenticatedFetch("/api/tasks")
      if (response.ok) {
        return await response.json()
      }
      throw new Error("Failed to fetch tasks")
    } catch (error) {
      console.error("Error fetching tasks:", error)
      return []
    }
  }

  async getTask(id: number): Promise<Task | null> {
    try {
      const response = await authService.authenticatedFetch(`/api/tasks/${id}`)
      if (response.ok) {
        return await response.json()
      }
      return null
    } catch (error) {
      console.error("Error fetching task:", error)
      return null
    }
  }

  async createTask(taskData: CreateTaskRequest): Promise<{ success: boolean; task?: Task; error?: string }> {
    try {
      const response = await authService.authenticatedFetch("/api/tasks", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(taskData),
      })

      const data = await response.json()

      if (response.ok) {
        return { success: true, task: data }
      } else {
        return { success: false, error: data.error || "Failed to create task" }
      }
    } catch (error) {
      return { success: false, error: "Network error" }
    }
  }

  async updateTask(id: number, updates: UpdateTaskRequest): Promise<{ success: boolean; task?: Task; error?: string }> {
    try {
      const response = await authService.authenticatedFetch(`/api/tasks/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(updates),
      })

      const data = await response.json()

      if (response.ok) {
        return { success: true, task: data }
      } else {
        return { success: false, error: data.error || "Failed to update task" }
      }
    } catch (error) {
      return { success: false, error: "Network error" }
    }
  }

  async deleteTask(id: number): Promise<{ success: boolean; error?: string }> {
    try {
      const response = await authService.authenticatedFetch(`/api/tasks/${id}`, {
        method: "DELETE",
      })

      if (response.ok) {
        return { success: true }
      } else {
        const data = await response.json()
        return { success: false, error: data.error || "Failed to delete task" }
      }
    } catch (error) {
      return { success: false, error: "Network error" }
    }
  }
}

export const taskService = new TaskService()
