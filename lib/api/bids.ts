import { authService } from "@/lib/auth"

export interface Bid {
  id: number
  taskTitle: string
  freelancerEmail: string
  status: "PENDING" | "ACCEPTED" | "REJECTED"
  amount?: number
}

export interface CreateBidRequest {
  amount: number
}

class BidService {
  async getBidsForTask(taskId: number): Promise<Bid[]> {
    try {
      const response = await authService.authenticatedFetch(`/api/tasks/${taskId}/bids`)
      if (response.ok) {
        return await response.json()
      }
      throw new Error("Failed to fetch bids")
    } catch (error) {
      console.error("Error fetching bids:", error)
      return []
    }
  }

  async createBid(taskId: number, bidData: CreateBidRequest): Promise<{ success: boolean; bid?: Bid; error?: string }> {
    try {
      const response = await authService.authenticatedFetch(`/api/tasks/${taskId}/bids`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(bidData),
      })

      const data = await response.json()

      if (response.ok) {
        return { success: true, bid: data }
      } else {
        return { success: false, error: data.error || "Failed to create bid" }
      }
    } catch (error) {
      return { success: false, error: "Network error" }
    }
  }

  async acceptBid(bidId: number): Promise<{ success: boolean; error?: string }> {
    try {
      const response = await authService.authenticatedFetch(`/api/bids/${bidId}/accept`, {
        method: "POST",
      })

      const data = await response.json()

      if (response.ok) {
        return { success: true }
      } else {
        return { success: false, error: data.error || "Failed to accept bid" }
      }
    } catch (error) {
      return { success: false, error: "Network error" }
    }
  }
}

export const bidService = new BidService()
