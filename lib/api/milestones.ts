import { authService } from "@/lib/auth"

export interface Milestone {
  id: number
  taskId: number
  title: string
  status: "PENDING" | "IN_REVIEW" | "APPROVED" | "REVISION_REQUESTED"
}

export interface CreateMilestoneRequest {
  title: string
}

export interface UpdateMilestoneRequest {
  status?: string
}

class MilestoneService {
  async getMilestonesForTask(taskId: number): Promise<Milestone[]> {
    try {
      const response = await authService.authenticatedFetch(`/api/tasks/${taskId}/milestones`)
      if (response.ok) {
        return await response.json()
      }
      throw new Error("Failed to fetch milestones")
    } catch (error) {
      console.error("Error fetching milestones:", error)
      return []
    }
  }

  async createMilestone(
    taskId: number,
    milestoneData: CreateMilestoneRequest,
  ): Promise<{ success: boolean; milestone?: Milestone; error?: string }> {
    try {
      const response = await authService.authenticatedFetch(`/api/tasks/${taskId}/milestones`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(milestoneData),
      })

      const data = await response.json()

      if (response.ok) {
        return { success: true, milestone: data }
      } else {
        return { success: false, error: data.error || "Failed to create milestone" }
      }
    } catch (error) {
      return { success: false, error: "Network error" }
    }
  }

  async updateMilestone(
    milestoneId: number,
    updates: UpdateMilestoneRequest,
  ): Promise<{ success: boolean; milestone?: Milestone; error?: string }> {
    try {
      const response = await authService.authenticatedFetch(`/api/milestones/${milestoneId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(updates),
      })

      const data = await response.json()

      if (response.ok) {
        return { success: true, milestone: data }
      } else {
        return { success: false, error: data.error || "Failed to update milestone" }
      }
    } catch (error) {
      return { success: false, error: "Network error" }
    }
  }
}

export const milestoneService = new MilestoneService()
