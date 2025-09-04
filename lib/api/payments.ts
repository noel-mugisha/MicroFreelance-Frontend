import { authService } from "../auth"

export interface Payment {
  id: number
  amount: number
  status: "PENDING" | "COMPLETED" | "FAILED" | "REFUNDED"
  stripePaymentIntentId: string
  taskId: number
  taskTitle: string
  clientId: number
  freelancerId: number
  createdAt: string
  updatedAt: string
}

export interface PaymentIntent {
  clientSecret: string
  paymentIntentId: string
}

export interface PaymentRequest {
  taskId: number
  amount: number
  description?: string
}

export interface PaymentError {
  code: string
  message: string
  details?: Record<string, unknown>
}

export class PaymentApiError extends Error {
  constructor(
    message: string,
    public code: string,
    public statusCode: number,
    public details?: Record<string, unknown>,
  ) {
    super(message)
    this.name = "PaymentApiError"
  }
}

export const paymentsApi = {
  async createPaymentIntent(request: PaymentRequest): Promise<PaymentIntent> {
    try {
      const response = await authService.authenticatedFetch("/api/payments/create-intent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(request),
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new PaymentApiError(
          errorData.message || "Failed to create payment intent",
          errorData.code || "PAYMENT_INTENT_FAILED",
          response.status,
          errorData,
        )
      }

      return response.json()
    } catch (error) {
      if (error instanceof PaymentApiError) throw error
      throw new PaymentApiError("Network error while creating payment intent", "NETWORK_ERROR", 0)
    }
  },

  async confirmPayment(paymentIntentId: string): Promise<Payment> {
    try {
      const response = await authService.authenticatedFetch(`/api/payments/${paymentIntentId}/confirm`, {
        method: "POST",
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new PaymentApiError(
          errorData.message || "Failed to confirm payment",
          errorData.code || "PAYMENT_CONFIRMATION_FAILED",
          response.status,
          errorData,
        )
      }

      return response.json()
    } catch (error) {
      if (error instanceof PaymentApiError) throw error
      throw new PaymentApiError("Network error while confirming payment", "NETWORK_ERROR", 0)
    }
  },

  async getPayments(page = 0, size = 10): Promise<{ content: Payment[]; totalElements: number }> {
    try {
      const response = await authService.authenticatedFetch(`/api/payments?page=${page}&size=${size}`)

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new PaymentApiError(
          errorData.message || "Failed to fetch payments",
          errorData.code || "FETCH_PAYMENTS_FAILED",
          response.status,
          errorData,
        )
      }

      return response.json()
    } catch (error) {
      if (error instanceof PaymentApiError) throw error
      throw new PaymentApiError("Network error while fetching payments", "NETWORK_ERROR", 0)
    }
  },

  async getPaymentById(paymentId: number): Promise<Payment> {
    try {
      const response = await authService.authenticatedFetch(`/api/payments/${paymentId}`)

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new PaymentApiError(
          errorData.message || "Failed to fetch payment",
          errorData.code || "FETCH_PAYMENT_FAILED",
          response.status,
          errorData,
        )
      }

      return response.json()
    } catch (error) {
      if (error instanceof PaymentApiError) throw error
      throw new PaymentApiError("Network error while fetching payment", "NETWORK_ERROR", 0)
    }
  },

  async refundPayment(paymentId: number): Promise<Payment> {
    try {
      const response = await authService.authenticatedFetch(`/api/payments/${paymentId}/refund`, {
        method: "POST",
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new PaymentApiError(
          errorData.message || "Failed to refund payment",
          errorData.code || "REFUND_FAILED",
          response.status,
          errorData,
        )
      }

      return response.json()
    } catch (error) {
      if (error instanceof PaymentApiError) throw error
      throw new PaymentApiError("Network error while processing refund", "NETWORK_ERROR", 0)
    }
  },
}
