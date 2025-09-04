"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import type { Payment } from "@/lib/api/payments"
import { CreditCard, RefreshCw, AlertCircle, CheckCircle, XCircle } from "lucide-react"
import { formatDistanceToNow } from "date-fns"

interface PaymentCardProps {
  payment: Payment
  onRefund?: (paymentId: number) => void
  showActions?: boolean
}

export function PaymentCard({ payment, onRefund, showActions = false }: PaymentCardProps) {
  const getStatusIcon = (status: string) => {
    switch (status) {
      case "COMPLETED":
        return <CheckCircle className="h-4 w-4 text-green-600" />
      case "PENDING":
        return <RefreshCw className="h-4 w-4 text-yellow-600" />
      case "FAILED":
        return <XCircle className="h-4 w-4 text-red-600" />
      case "REFUNDED":
        return <AlertCircle className="h-4 w-4 text-gray-600" />
      default:
        return <CreditCard className="h-4 w-4 text-gray-600" />
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "COMPLETED":
        return <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Completed</Badge>
      case "PENDING":
        return <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100">Pending</Badge>
      case "FAILED":
        return <Badge className="bg-red-100 text-red-800 hover:bg-red-100">Failed</Badge>
      case "REFUNDED":
        return <Badge className="bg-gray-100 text-gray-800 hover:bg-gray-100">Refunded</Badge>
      default:
        return <Badge variant="secondary">{status}</Badge>
    }
  }

  return (
    <Card className="border-slate-200 hover:shadow-md transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold text-slate-900 flex items-center space-x-2">
            {getStatusIcon(payment.status)}
            <span>${payment.amount.toFixed(2)}</span>
          </CardTitle>
          {getStatusBadge(payment.status)}
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div>
          <h4 className="font-medium text-slate-900 mb-1">{payment.taskTitle}</h4>
          <p className="text-sm text-slate-600">Payment ID: {payment.id}</p>
          <p className="text-sm text-slate-600">Stripe ID: {payment.stripePaymentIntentId}</p>
        </div>

        <div className="flex items-center justify-between text-sm text-slate-500">
          <span>{formatDistanceToNow(new Date(payment.createdAt), { addSuffix: true })}</span>
          {payment.updatedAt !== payment.createdAt && (
            <span>Updated {formatDistanceToNow(new Date(payment.updatedAt), { addSuffix: true })}</span>
          )}
        </div>

        {showActions && payment.status === "COMPLETED" && onRefund && (
          <div className="pt-2 border-t border-slate-200">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onRefund(payment.id)}
              className="text-red-600 border-red-200 hover:bg-red-50"
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              Request Refund
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
