"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { PaymentCard } from "@/components/payments/payment-card"
import { type Payment, paymentsApi } from "@/lib/api/payments"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { CreditCard, Search, DollarSign, TrendingUp, History, Loader2 } from "lucide-react"
import { toast } from "@/hooks/use-toast"

export default function PaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [currentPage, setCurrentPage] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [totalPayments, setTotalPayments] = useState(0)
  
  const pageSize = 9; // Define page size for consistency

  useEffect(() => {
    loadPayments()
  }, [currentPage])

  const loadPayments = async () => {
    try {
      setLoading(true)
      const data = await paymentsApi.getPayments(currentPage, pageSize)
      setPayments(data.content)
      setTotalPayments(data.totalElements)
      
      // Correctly calculate totalPages on the frontend
      const calculatedTotalPages = Math.ceil(data.totalElements / pageSize);
      setTotalPages(calculatedTotalPages);

    } catch (error) {
      toast({
        title: "Error Loading Payments",
        description: "There was a problem fetching your payment history. Please try again later.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleRefund = async (paymentId: number) => {
    if (!confirm("Are you sure you want to request a refund for this payment? This action cannot be undone.")) return

    try {
      await paymentsApi.refundPayment(paymentId)
      toast({
        title: "Refund Requested",
        description: "Your refund request has been submitted and is being processed.",
      })
      loadPayments()
    } catch (error) {
      toast({
        title: "Refund Failed",
        description: "There was an issue processing your refund request.",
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

  const stats = {
    totalPaid: payments.reduce((sum, p) => (p.status === "COMPLETED" ? sum + p.amount : sum), 0),
    pendingAmount: payments.reduce((sum, p) => (p.status === "PENDING" ? sum + p.amount : sum), 0),
    totalTransactions: totalPayments,
  }

  const handlePreviousPage = () => setCurrentPage((prev) => Math.max(0, prev - 1));
  const handleNextPage = () => setCurrentPage((prev) => Math.min(totalPages - 1, prev + 1));

  const renderTabContent = (status: string, payments: Payment[]) => {
    if (loading) {
        return (
             <div className="flex items-center justify-center py-20">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        )
    }
    
    return payments.length > 0 ? (
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {payments.map((payment, i) => (
           <div key={payment.id} className="animate-in fade-in-0 slide-in-from-bottom-5" style={{animationDelay: `${i*50}ms`, animationFillMode: 'backwards'}}>
            <PaymentCard payment={payment} onRefund={handleRefund} showActions={payment.status === "COMPLETED"} />
           </div>
        ))}
      </div>
    ) : (
      <div className="text-center py-20 border-2 border-dashed rounded-lg">
        <CreditCard className="h-12 w-12 text-muted-foreground/50 mx-auto mb-4" />
        <h3 className="text-xl font-semibold">No Payments Found</h3>
        <p className="text-muted-foreground">
          {searchTerm ? "No payments match your search." : `You have no ${status.toLowerCase()} payments.`}
        </p>
      </div>
    )
  }

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <CreditCard className="h-7 w-7 text-primary" />
            Payments
          </h1>
          <p className="text-muted-foreground">Manage your payment history and transactions.</p>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-6 md:grid-cols-3">
          <Card className="shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Paid</CardTitle>
              <DollarSign className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${stats.totalPaid.toFixed(2)}</div>
              <p className="text-xs text-muted-foreground">All completed payments</p>
            </CardContent>
          </Card>

          <Card className="shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Pending</CardTitle>
              <History className="h-4 w-4 text-amber-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${stats.pendingAmount.toFixed(2)}</div>
              <p className="text-xs text-muted-foreground">Awaiting processing</p>
            </CardContent>
          </Card>

          <Card className="shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Transactions</CardTitle>
              <TrendingUp className="h-4 w-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalTransactions}</div>
              <p className="text-xs text-muted-foreground">Across all statuses</p>
            </CardContent>
          </Card>
        </div>
        
        <Card>
          <CardHeader>
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <CardTitle>Transaction History</CardTitle>
                  <CardDescription>Browse and filter your past payments.</CardDescription>
                </div>
                <div className="relative w-full sm:w-64">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                    placeholder="Search by title or ID..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                    />
                </div>
              </div>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="all" className="space-y-6">
              <TabsList>
                <TabsTrigger value="all">All ({filteredPayments.length})</TabsTrigger>
                <TabsTrigger value="completed">Completed ({getPaymentsByStatus("COMPLETED").length})</TabsTrigger>
                <TabsTrigger value="pending">Pending ({getPaymentsByStatus("PENDING").length})</TabsTrigger>
                <TabsTrigger value="failed">Failed ({getPaymentsByStatus("FAILED").length})</TabsTrigger>
                <TabsTrigger value="refunded">Refunded ({getPaymentsByStatus("REFUNDED").length})</TabsTrigger>
              </TabsList>

              <TabsContent value="all">{renderTabContent("all", filteredPayments)}</TabsContent>
              <TabsContent value="completed">{renderTabContent("completed", getPaymentsByStatus("COMPLETED"))}</TabsContent>
              <TabsContent value="pending">{renderTabContent("pending", getPaymentsByStatus("PENDING"))}</TabsContent>
              <TabsContent value="failed">{renderTabContent("failed", getPaymentsByStatus("FAILED"))}</TabsContent>
              <TabsContent value="refunded">{renderTabContent("refunded", getPaymentsByStatus("REFUNDED"))}</TabsContent>
            </Tabs>
          </CardContent>
        </Card>
        
        {/* Pagination */}
        {totalPayments > pageSize && (
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
                Page <strong>{currentPage + 1}</strong> of <strong>{totalPages}</strong>
            </p>
            <div className="flex space-x-2">
              <Button
                variant="outline"
                onClick={handlePreviousPage}
                disabled={currentPage === 0}
              >
                Previous
              </Button>
              <Button
                variant="outline"
                onClick={handleNextPage}
                disabled={currentPage >= totalPages - 1}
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