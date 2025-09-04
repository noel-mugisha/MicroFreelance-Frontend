"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { PaymentCard } from "@/components/payments/payment-card"
import { type Payment, paymentsApi } from "@/lib/api/payments"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { CreditCard, Search, DollarSign, TrendingUp, AlertCircle } from "lucide-react"
import { toast } from "@/hooks/use-toast"

export default function PaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [currentPage, setCurrentPage] = useState(0)
  const [totalPayments, setTotalPayments] = useState(0)

  useEffect(() => {
    loadPayments()
  }, [currentPage])

  const loadPayments = async () => {
    try {
      setLoading(true)
      const data = await paymentsApi.getPayments(currentPage, 10)
      setPayments(data.content)
      setTotalPayments(data.totalElements)
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load payments",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleRefund = async (paymentId: number) => {
    if (!confirm("Are you sure you want to request a refund for this payment?")) return

    try {
      await paymentsApi.refundPayment(paymentId)
      toast({
        title: "Refund Requested",
        description: "Your refund request has been submitted",
      })
      loadPayments()
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to process refund request",
        variant: "destructive",
      })
    }
  }

  const filteredPayments = payments.filter(
    (payment) =>
      payment.taskTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
      payment.stripePaymentIntentId.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const getPaymentsByStatus = (status: string) => {
    return filteredPayments.filter((payment) => payment.status === status)
  }

  const totalAmount = payments.reduce(
    (sum, payment) => (payment.status === "COMPLETED" ? sum + payment.amount : sum),
    0,
  )

  const pendingAmount = payments.reduce(
    (sum, payment) => (payment.status === "PENDING" ? sum + payment.amount : sum),
    0,
  )

  if (loading && payments.length === 0) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-600 mx-auto"></div>
            <p className="mt-2 text-slate-600">Loading payments...</p>
          </div>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Payments</h1>
            <p className="text-slate-600">Manage your payment history and transactions</p>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-4 md:grid-cols-3">
          <Card className="border-slate-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">Total Paid</CardTitle>
              <DollarSign className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-slate-900">${totalAmount.toFixed(2)}</div>
              <p className="text-xs text-slate-500 mt-1">Completed payments</p>
            </CardContent>
          </Card>

          <Card className="border-slate-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">Pending</CardTitle>
              <AlertCircle className="h-4 w-4 text-yellow-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-slate-900">${pendingAmount.toFixed(2)}</div>
              <p className="text-xs text-slate-500 mt-1">Awaiting processing</p>
            </CardContent>
          </Card>

          <Card className="border-slate-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">Total Transactions</CardTitle>
              <TrendingUp className="h-4 w-4 text-cyan-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-slate-900">{payments.length}</div>
              <p className="text-xs text-slate-500 mt-1">All time transactions</p>
            </CardContent>
          </Card>
        </div>

        {/* Search */}
        <div className="flex items-center space-x-2">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input
              placeholder="Search payments..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 border-slate-300"
            />
          </div>
        </div>

        {/* Payments Tabs */}
        <Tabs defaultValue="all" className="space-y-4">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="all">All ({filteredPayments.length})</TabsTrigger>
            <TabsTrigger value="completed">Completed ({getPaymentsByStatus("COMPLETED").length})</TabsTrigger>
            <TabsTrigger value="pending">Pending ({getPaymentsByStatus("PENDING").length})</TabsTrigger>
            <TabsTrigger value="failed">Failed ({getPaymentsByStatus("FAILED").length})</TabsTrigger>
            <TabsTrigger value="refunded">Refunded ({getPaymentsByStatus("REFUNDED").length})</TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="space-y-4">
            {filteredPayments.length > 0 ? (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {filteredPayments.map((payment) => (
                  <PaymentCard key={payment.id} payment={payment} onRefund={handleRefund} showActions={true} />
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <CreditCard className="h-12 w-12 text-slate-300 mx-auto mb-4" />
                <p className="text-slate-500">
                  {searchTerm ? "No payments found matching your search." : "No payments found."}
                </p>
              </div>
            )}
          </TabsContent>

          {["completed", "pending", "failed", "refunded"].map((status) => (
            <TabsContent key={status} value={status} className="space-y-4">
              {getPaymentsByStatus(status.toUpperCase()).length > 0 ? (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {getPaymentsByStatus(status.toUpperCase()).map((payment) => (
                    <PaymentCard
                      key={payment.id}
                      payment={payment}
                      onRefund={handleRefund}
                      showActions={status === "completed"}
                    />
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <CreditCard className="h-12 w-12 text-slate-300 mx-auto mb-4" />
                  <p className="text-slate-500">No {status} payments found.</p>
                </div>
              )}
            </TabsContent>
          ))}
        </Tabs>

        {/* Pagination */}
        {totalPayments > 10 && (
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-600">
              Showing {currentPage * 10 + 1} to {Math.min((currentPage + 1) * 10, totalPayments)} of {totalPayments}{" "}
              payments
            </p>
            <div className="flex space-x-2">
              <Button
                variant="outline"
                onClick={() => setCurrentPage(Math.max(0, currentPage - 1))}
                disabled={currentPage === 0}
                className="border-slate-300"
              >
                Previous
              </Button>
              <Button
                variant="outline"
                onClick={() => setCurrentPage(currentPage + 1)}
                disabled={(currentPage + 1) * 10 >= totalPayments}
                className="border-slate-300"
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}
