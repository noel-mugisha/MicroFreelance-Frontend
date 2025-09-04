"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog"
import { BidCard } from "@/components/bids/bid-card"
import { CreateBidDialog } from "@/components/bids/create-bid-dialog"
import { PaymentForm } from "@/components/payments/payment-form"
import type { Task } from "@/lib/api/tasks"
import type { Bid } from "@/lib/api/bids"
import { bidService } from "@/lib/api/bids"
import { useAuth } from "@/hooks/use-auth"
import {
  DollarSign,
  User,
  Calendar,
  FileText,
  Loader2,
  AlertCircle,
  Target,
  MessageSquare,
  CreditCard,
} from "lucide-react"

interface TaskDetailViewProps {
  task: Task
  onBack?: () => void
}

export function TaskDetailView({ task, onBack }: TaskDetailViewProps) {
  const { user } = useAuth()
  const router = useRouter()
  const [bids, setBids] = useState<Bid[]>([])
  const [loadingBids, setLoadingBids] = useState(true)
  const [error, setError] = useState("")
  const [showPaymentDialog, setShowPaymentDialog] = useState(false)

  useEffect(() => {
    if (user?.role === "CLIENT") {
      loadBids()
    } else {
      setLoadingBids(false)
    }
  }, [user])

  const loadBids = async () => {
    setLoadingBids(true)
    setError("")
    try {
      const fetchedBids = await bidService.getBidsForTask(task.id)
      setBids(fetchedBids)
    } catch (err) {
      setError("Failed to load bids")
    }
    setLoadingBids(false)
  }

  const handleAcceptBid = async (bid: Bid) => {
    if (confirm("Are you sure you want to accept this bid? This will reject all other bids.")) {
      const result = await bidService.acceptBid(bid.id)
      if (result.success) {
        loadBids()
      } else {
        setError(result.error || "Failed to accept bid")
      }
    }
  }

  const handleBidCreated = () => {
    // Refresh bids if client is viewing
    if (user?.role === "CLIENT") {
      loadBids()
    }
  }

  const handleViewMilestones = () => {
    router.push(`/dashboard/tasks/${task.id}/milestones`)
  }

  const handleOpenChat = () => {
    router.push(`/dashboard/messages/${task.id}`)
  }

  const handlePaymentSuccess = () => {
    setShowPaymentDialog(false)
    // Optionally refresh task data or show success message
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "OPEN":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300"
      case "IN_PROGRESS":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300"
      case "COMPLETED":
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300"
      case "CANCELLED":
        return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300"
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300"
    }
  }

  const isClient = user?.role === "CLIENT"
  const isFreelancer = user?.role === "FREELANCER"
  const canBid = isFreelancer && task.status === "OPEN"
  const canChat = task.status === "IN_PROGRESS" || (isClient && bids.some((bid) => bid.status === "ACCEPTED"))
  const canMakePayment = isClient && (task.status === "IN_PROGRESS" || task.status === "COMPLETED")

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          {onBack && (
            <Button variant="outline" onClick={onBack}>
              ← Back
            </Button>
          )}
          <div>
            <h1 className="text-3xl font-bold">{task.title}</h1>
            <Badge className={getStatusColor(task.status)}>{task.status.replace("_", " ")}</Badge>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          {canChat && (
            <Button variant="outline" onClick={handleOpenChat}>
              <MessageSquare className="mr-2 h-4 w-4" />
              Chat
            </Button>
          )}
          <Button variant="outline" onClick={handleViewMilestones}>
            <Target className="mr-2 h-4 w-4" />
            Milestones
          </Button>
          {canMakePayment && (
            <Dialog open={showPaymentDialog} onOpenChange={setShowPaymentDialog}>
              <DialogTrigger asChild>
                <Button className="bg-cyan-600 hover:bg-cyan-700">
                  <CreditCard className="mr-2 h-4 w-4" />
                  Make Payment
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md">
                <PaymentForm
                  taskId={task.id}
                  taskTitle={task.title}
                  suggestedAmount={task.budget}
                  onSuccess={handlePaymentSuccess}
                  onCancel={() => setShowPaymentDialog(false)}
                />
              </DialogContent>
            </Dialog>
          )}
          {canBid && <CreateBidDialog task={task} onBidCreated={handleBidCreated} />}
        </div>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Task Details */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <FileText className="mr-2 h-5 w-5" />
                Project Description
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground whitespace-pre-wrap">{task.description}</p>
            </CardContent>
          </Card>

          {/* Bids Section - Only for clients */}
          {isClient && (
            <Card>
              <CardHeader>
                <CardTitle>Received Bids ({bids.length})</CardTitle>
              </CardHeader>
              <CardContent>
                {loadingBids ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="h-6 w-6 animate-spin" />
                  </div>
                ) : bids.length > 0 ? (
                  <div className="space-y-4">
                    {bids.map((bid) => (
                      <BidCard key={bid.id} bid={bid} onAccept={handleAcceptBid} showActions={true} isClient={true} />
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <div className="mx-auto h-12 w-12 bg-muted rounded-full flex items-center justify-center mb-4">
                      <FileText className="h-6 w-6 text-muted-foreground" />
                    </div>
                    <h3 className="text-lg font-medium mb-2">No bids yet</h3>
                    <p className="text-muted-foreground">
                      Freelancers will submit their proposals here. Check back soon!
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Project Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center space-x-2">
                <DollarSign className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">Budget:</span>
                <span className="font-medium">${task.budget.toLocaleString()}</span>
              </div>

              <div className="flex items-center space-x-2">
                <User className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">Client:</span>
                <span className="font-medium">Client #{task.createdByClient}</span>
              </div>

              <div className="flex items-center space-x-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">Status:</span>
                <Badge variant="outline">{task.status.replace("_", " ")}</Badge>
              </div>
            </CardContent>
          </Card>

          {/* Project Management */}
          <Card>
            <CardHeader>
              <CardTitle>Project Management</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button variant="outline" className="w-full justify-start bg-transparent" onClick={handleViewMilestones}>
                <Target className="mr-2 h-4 w-4" />
                View Milestones
              </Button>
              {canChat && (
                <Button variant="outline" className="w-full justify-start bg-transparent" onClick={handleOpenChat}>
                  <MessageSquare className="mr-2 h-4 w-4" />
                  Open Chat
                </Button>
              )}
              {canMakePayment && (
                <Button
                  variant="outline"
                  className="w-full justify-start bg-transparent"
                  onClick={() => setShowPaymentDialog(true)}
                >
                  <CreditCard className="mr-2 h-4 w-4" />
                  Make Payment
                </Button>
              )}
              <p className="text-xs text-muted-foreground">Track project progress and communicate with team members.</p>
            </CardContent>
          </Card>

          {/* Freelancer Actions */}
          {isFreelancer && (
            <Card>
              <CardHeader>
                <CardTitle>Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {canBid ? (
                  <>
                    <CreateBidDialog task={task} onBidCreated={handleBidCreated} />
                    <p className="text-xs text-muted-foreground">
                      Submit a competitive bid to get hired for this project.
                    </p>
                  </>
                ) : (
                  <div className="text-center py-4">
                    <p className="text-sm text-muted-foreground">
                      {task.status === "IN_PROGRESS"
                        ? "This project is currently in progress"
                        : task.status === "COMPLETED"
                          ? "This project has been completed"
                          : "Bidding is not available for this project"}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
