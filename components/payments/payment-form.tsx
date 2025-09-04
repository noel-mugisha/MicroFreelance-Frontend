"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { CreditCard, Loader2, AlertCircle } from "lucide-react"
import { paymentsApi, type PaymentRequest } from "@/lib/api/payments"
import { toast } from "@/hooks/use-toast"
import { Alert, AlertDescription } from "@/components/ui/alert"

interface PaymentFormProps {
  taskId: number
  taskTitle: string
  suggestedAmount?: number
  onSuccess?: () => void
  onCancel?: () => void
}

export function PaymentForm({ taskId, taskTitle, suggestedAmount = 0, onSuccess, onCancel }: PaymentFormProps) {
  const [amount, setAmount] = useState(suggestedAmount.toString())
  const [description, setDescription] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    const paymentAmount = Number.parseFloat(amount)
    if (isNaN(paymentAmount) || paymentAmount <= 0) {
      setError("Please enter a valid payment amount greater than $0.00")
      return
    }

    if (paymentAmount > 10000) {
      setError("Payment amount cannot exceed $10,000.00")
      return
    }

    setLoading(true)
    try {
      const request: PaymentRequest = {
        taskId,
        amount: paymentAmount,
        description: description.trim() || undefined,
      }

      const paymentIntent = await paymentsApi.createPaymentIntent(request)

      // Create Stripe payment element or redirect to payment page
      // This would typically integrate with Stripe Elements or redirect to a payment page
      const confirmed = await paymentsApi.confirmPayment(paymentIntent.paymentIntentId)

      if (confirmed.status === "COMPLETED") {
        toast({
          title: "Payment Successful",
          description: `Payment of $${paymentAmount.toFixed(2)} has been processed successfully`,
        })
        onSuccess?.()
      } else if (confirmed.status === "PENDING") {
        toast({
          title: "Payment Processing",
          description: "Your payment is being processed. You will be notified once completed.",
        })
        onSuccess?.()
      } else {
        throw new Error("Payment failed")
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Payment processing failed"
      setError(errorMessage)
      toast({
        title: "Payment Failed",
        description: errorMessage,
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card className="border-slate-200">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <CreditCard className="h-5 w-5 text-cyan-600" />
          <span>Make Payment</span>
        </CardTitle>
        <p className="text-sm text-slate-600">
          Payment for: <span className="font-medium">{taskTitle}</span>
        </p>
      </CardHeader>
      <CardContent>
        {error && (
          <Alert variant="destructive" className="mb-4">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="amount">Amount ($)</Label>
            <Input
              id="amount"
              type="number"
              step="0.01"
              min="0.01"
              max="10000"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Enter payment amount"
              className="border-slate-300"
              required
              disabled={loading}
            />
            <p className="text-xs text-slate-500 mt-1">Maximum payment amount: $10,000.00</p>
          </div>

          <div>
            <Label htmlFor="description">Description (Optional)</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Payment description or notes"
              className="border-slate-300"
              rows={3}
              maxLength={500}
              disabled={loading}
            />
            <p className="text-xs text-slate-500 mt-1">{description.length}/500 characters</p>
          </div>

          <div className="flex space-x-3 pt-4">
            <Button type="submit" disabled={loading || !amount} className="flex-1 bg-cyan-600 hover:bg-cyan-700">
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Processing Payment...
                </>
              ) : (
                <>
                  <CreditCard className="mr-2 h-4 w-4" />
                  Pay ${Number.parseFloat(amount || "0").toFixed(2)}
                </>
              )}
            </Button>
            {onCancel && (
              <Button
                type="button"
                variant="outline"
                onClick={onCancel}
                disabled={loading}
                className="border-slate-300 bg-transparent"
              >
                Cancel
              </Button>
            )}
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
