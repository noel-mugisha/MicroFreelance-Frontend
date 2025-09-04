"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/hooks/use-auth"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { BidCard } from "@/components/bids/bid-card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { taskService, type Task } from "@/lib/api/tasks"
import { bidService, type Bid } from "@/lib/api/bids"
import { Loader2, AlertCircle, FileText } from "lucide-react"

export default function BidsPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [tasks, setTasks] = useState<Task[]>([])
  const [allBids, setAllBids] = useState<Bid[]>([])
  const [loadingData, setLoadingData] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    if (!loading && !user) {
      router.push("/auth")
      return
    }

    if (user) {
      loadData()
    }
  }, [user, loading, router])

  const loadData = async () => {
    setLoadingData(true)
    setError("")
    try {
      const fetchedTasks = await taskService.getTasks()
      setTasks(fetchedTasks)

      // If client, load bids for their tasks
      if (user?.role === "CLIENT") {
        const bidsPromises = fetchedTasks.map((task) => bidService.getBidsForTask(task.id))
        const bidsArrays = await Promise.all(bidsPromises)
        const flatBids = bidsArrays.flat()
        setAllBids(flatBids)
      }
    } catch (err) {
      setError("Failed to load data")
    }
    setLoadingData(false)
  }

  const handleAcceptBid = async (bid: Bid) => {
    if (confirm("Are you sure you want to accept this bid? This will reject all other bids.")) {
      const result = await bidService.acceptBid(bid.id)
      if (result.success) {
        loadData()
      } else {
        setError(result.error || "Failed to accept bid")
      }
    }
  }

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  const pendingBids = allBids.filter((bid) => bid.status === "PENDING")
  const acceptedBids = allBids.filter((bid) => bid.status === "ACCEPTED")
  const rejectedBids = allBids.filter((bid) => bid.status === "REJECTED")

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold">Bids</h1>
          <p className="text-muted-foreground">
            {user.role === "CLIENT"
              ? "Review and manage bids on your posted tasks"
              : "Track your submitted bids and their status"}
          </p>
        </div>

        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {loadingData ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin" />
          </div>
        ) : user.role === "CLIENT" ? (
          /* Client View - Manage received bids */
          <Tabs defaultValue="pending" className="space-y-4">
            <TabsList>
              <TabsTrigger value="pending">Pending ({pendingBids.length})</TabsTrigger>
              <TabsTrigger value="accepted">Accepted ({acceptedBids.length})</TabsTrigger>
              <TabsTrigger value="rejected">Rejected ({rejectedBids.length})</TabsTrigger>
            </TabsList>

            <TabsContent value="pending" className="space-y-4">
              {pendingBids.length > 0 ? (
                <div className="grid gap-4 md:grid-cols-2">
                  {pendingBids.map((bid) => (
                    <BidCard key={bid.id} bid={bid} onAccept={handleAcceptBid} showActions={true} isClient={true} />
                  ))}
                </div>
              ) : (
                <Card>
                  <CardContent className="text-center py-8">
                    <div className="mx-auto h-12 w-12 bg-muted rounded-full flex items-center justify-center mb-4">
                      <FileText className="h-6 w-6 text-muted-foreground" />
                    </div>
                    <h3 className="text-lg font-medium mb-2">No pending bids</h3>
                    <p className="text-muted-foreground">You don't have any pending bids to review at the moment.</p>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="accepted" className="space-y-4">
              {acceptedBids.length > 0 ? (
                <div className="grid gap-4 md:grid-cols-2">
                  {acceptedBids.map((bid) => (
                    <BidCard key={bid.id} bid={bid} showActions={false} isClient={true} />
                  ))}
                </div>
              ) : (
                <Card>
                  <CardContent className="text-center py-8">
                    <h3 className="text-lg font-medium mb-2">No accepted bids</h3>
                    <p className="text-muted-foreground">You haven't accepted any bids yet.</p>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="rejected" className="space-y-4">
              {rejectedBids.length > 0 ? (
                <div className="grid gap-4 md:grid-cols-2">
                  {rejectedBids.map((bid) => (
                    <BidCard key={bid.id} bid={bid} showActions={false} isClient={true} />
                  ))}
                </div>
              ) : (
                <Card>
                  <CardContent className="text-center py-8">
                    <h3 className="text-lg font-medium mb-2">No rejected bids</h3>
                    <p className="text-muted-foreground">You haven't rejected any bids yet.</p>
                  </CardContent>
                </Card>
              )}
            </TabsContent>
          </Tabs>
        ) : (
          /* Freelancer View - Show available tasks to bid on */
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Available Tasks</CardTitle>
                <CardDescription>Browse open tasks and submit your bids</CardDescription>
              </CardHeader>
              <CardContent>
                {tasks.filter((task) => task.status === "OPEN").length > 0 ? (
                  <div className="space-y-4">
                    {tasks
                      .filter((task) => task.status === "OPEN")
                      .map((task) => (
                        <div
                          key={task.id}
                          className="p-4 border rounded-lg hover:bg-muted/50 cursor-pointer transition-colors"
                          onClick={() => router.push(`/dashboard/tasks/${task.id}`)}
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <h3 className="font-medium">{task.title}</h3>
                              <p className="text-sm text-muted-foreground line-clamp-2 mt-1">{task.description}</p>
                              <div className="flex items-center space-x-4 mt-2 text-sm text-muted-foreground">
                                <span>Budget: ${task.budget.toLocaleString()}</span>
                                <span>Status: {task.status}</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <div className="mx-auto h-12 w-12 bg-muted rounded-full flex items-center justify-center mb-4">
                      <FileText className="h-6 w-6 text-muted-foreground" />
                    </div>
                    <h3 className="text-lg font-medium mb-2">No open tasks</h3>
                    <p className="text-muted-foreground">
                      There are no open tasks available for bidding at the moment.
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}
