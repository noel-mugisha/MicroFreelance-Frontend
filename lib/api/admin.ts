import { authService } from "../auth"

export interface AdminStats {
  totalUsers: number
  totalTasks: number
  totalBids: number
  totalRevenue: number
  activeUsers: number
  completedTasks: number
}

export interface UserManagement {
  id: number
  username: string
  email: string
  fullName: string
  role: "CLIENT" | "FREELANCER" | "ADMIN"
  status: "ACTIVE" | "SUSPENDED" | "PENDING"
  createdAt: string
  lastLogin: string
}

export const adminApi = {
  async getStats(): Promise<AdminStats> {
    const response = await authService.authenticatedFetch("/api/admin/stats")
    if (!response.ok) throw new Error("Failed to fetch admin stats")
    return response.json()
  },

  async getUsers(page = 0, size = 10): Promise<{ content: UserManagement[]; totalElements: number }> {
    const response = await authService.authenticatedFetch(`/api/admin/users?page=${page}&size=${size}`)
    if (!response.ok) throw new Error("Failed to fetch users")
    return response.json()
  },

  async updateUserStatus(userId: number, status: "ACTIVE" | "SUSPENDED"): Promise<void> {
    const response = await authService.authenticatedFetch(`/api/admin/users/${userId}/status`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    })
    if (!response.ok) throw new Error("Failed to update user status")
  },

  async deleteUser(userId: number): Promise<void> {
    const response = await authService.authenticatedFetch(`/api/admin/users/${userId}`, {
      method: "DELETE",
    })
    if (!response.ok) throw new Error("Failed to delete user")
  },
}
