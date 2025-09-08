"use client"

import { useEffect, useState, useMemo } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/hooks/use-auth"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { BidCard } from "@/components/bids/bid-card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { taskService, type Task } from "@/lib/api/tasks"
import { bidService, type Bid } from "@/lib/api/bids"
import { Handshake, AlertCircle, FileText, Search, Briefcase, ArrowRight } from "lucide-react"

// Skeleton component for a cleaner loading state
const BidCardSkeleton = () => (
  <Card className="shadow-sm">
    <CardHeader>
      <div className="flex items-start justify-between">
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-5 w-20 rounded-md" />
      </div>
    </CardHeader>
    <CardContent className="space-y-3">
      <Skeleton className="h-4 w-1/2" />
      <Skeleton className="h-4 w-full" />
    </CardContent>
    <CardFooter>
      <Skeleton className="h-8 w-24 rounded-md" />
    </CardFooter>
  </Card>
)

// Empty state component for reuse
const EmptyState = ({ title, description }: { title: string; description: string }) => (
  <Card className="border-dashed shadow-none">
    <CardContent className="text-center p-12">
      <div className="mx-auto h-14 w-14 bg-muted rounded-full flex items-center justify-center mb-4">
        <FileText className="h-7 w-7 text-muted-foreground" />
      </div>
      <h3 className="text-xl font-semibold mb-2">{title}</h3>
      <p className="text-muted-foreground">{description}</p>
    </CardContent>
  </Card>
)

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
      if (user?.role === "CLIENT") {
        const fetchedTasks = await taskService.getTasks()
        const bidsPromises = fetchedTasks.map((task) => bidService.getBidsForTask(task.id))
        const bidsArrays = await Promise.all(bidsPromises)
        setAllBids(bidsArrays.flat())
      } else if (user?.role === "FREELANCER") {
        const fetchedTasks = await taskService.getTasks()
        setTasks(fetchedTasks.filter((task) => task.status === "OPEN"))
      }
    } catch (err) {
      setError("Failed to load required data. Please refresh the page.")
    } finally {
      setLoadingData(false)
    }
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

  const clientBids = useMemo(() => ({
    pending: allBids.filter((bid) => bid.status === "PENDING"),
    accepted: allBids.filter((bid) => bid.status === "ACCEPTED"),
    rejected: allBids.filter((bid) => bid.status === "REJECTED"),
  }), [allBids])


  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary"></div>
      </div>
    )
  }

  const renderContent = () => {
    if (loadingData) {
      return (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => <BidCardSkeleton key={i} />)}
        </div>
      )
    }

    if (error) {
      return (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )
    }
    
    if (user.role === "CLIENT") {
      return (
        <Tabs defaultValue="pending" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3 sm:w-auto sm:inline-flex">
            <TabsTrigger value="pending">Pending ({clientBids.pending.length})</TabsTrigger>
            <TabsTrigger value="accepted">Accepted ({clientBids.accepted.length})</TabsTrigger>
            <TabsTrigger value="rejected">Rejected ({clientBids.rejected.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="pending">
            {clientBids.pending.length > 0 ? (
              <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                {clientBids.pending.map((bid, i) => (
                  <div key={bid.id} className="animate-in fade-in-0 slide-in-from-bottom-5" style={{animationDelay: `${i*50}ms`, animationFillMode: 'backwards'}}>
                    <BidCard bid={bid} onAccept={handleAcceptBid} showActions={true} isClient={true} />
                  </div>
                ))}
              </div>
            ) : <EmptyState title="No Pending Bids" description="When freelancers bid on your tasks, you'll see them here." />}
          </TabsContent>

          <TabsContent value="accepted">
            {clientBids.accepted.length > 0 ? (
               <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                {clientBids.accepted.map((bid, i) => (
                   <div key={bid.id} className="animate-in fade-in-0 slide-in-from-bottom-5" style={{animationDelay: `${i*50}ms`, animationFillMode: 'backwards'}}>
                    <BidCard key={bid.id} bid={bid} showActions={false} isClient={true} />
                  </div>
                ))}
              </div>
            ) : <EmptyState title="No Accepted Bids" description="Accepted bids on your projects will be shown here." />}
          </TabsContent>

          <TabsContent value="rejected">
            {clientBids.rejected.length > 0 ? (
              <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                {clientBids.rejected.map((bid, i) => (
                  <div key={bid.id} className="animate-in fade-in-0 slide-in-from-bottom-5" style={{animationDelay: `${i*50}ms`, animationFillMode: 'backwards'}}>
                    <BidCard key={bid.id} bid={bid} showActions={false} isClient={true} />
                   </div>
                ))}
              </div>
            ) : <EmptyState title="No Rejected Bids" description="You haven't rejected any bids yet." />}
          </TabsContent>
        </Tabs>
      )
    }

    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="h-5 w-5" />
            Tasks Open for Bidding
          </CardTitle>
          <CardDescription>Browse open projects and submit your proposals to win new work.</CardDescription>
        </CardHeader>
        <CardContent>
          {tasks.length > 0 ? (
            <div className="space-y-4">
              {tasks.map((task, i) => (
                <Card 
                  key={task.id} 
                  className="hover:shadow-md hover:border-primary/50 transition-all duration-300 animate-in fade-in-0 slide-in-from-bottom-5" 
                  style={{animationDelay: `${i*50}ms`, animationFillMode: 'backwards'}}
                >
                  <div className="p-6 flex flex-col sm:flex-row items-start justify-between gap-4">
                    <div className="flex-1">
                      <h3 className="font-semibold text-lg text-foreground">{task.title}</h3>
                      <p className="text-sm text-muted-foreground line-clamp-2 mt-1">{task.description}</p>
                      <div className="flex items-center space-x-4 mt-3 text-sm font-medium">
                        <span className="flex items-center text-green-600">
                          Budget: ${task.budget.toLocaleString()}
                        </span>
                      </div>
                    </div>
                    <Button 
                      variant="outline"
                      onClick={() => router.push(`/dashboard/tasks/${task.id}`)}
                    >
                      View & Bid
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="mx-auto h-14 w-14 bg-muted rounded-full flex items-center justify-center mb-4">
                <Briefcase className="h-7 w-7 text-muted-foreground" />
              </div>
              <h3 className="text-xl font-semibold mb-2">No Open Tasks</h3>
              <p className="text-muted-foreground">
                There are no tasks available for bidding right now. Check back later!
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    )
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <Handshake className="h-7 w-7 text-primary"/>
              Bids
            </h1>
            <p className="text-muted-foreground">
              {user.role === "CLIENT"
                ? "Review and manage proposals on your posted tasks."
                : "Find new projects and manage your submitted bids."}
            </p>
          </div>
        </div>
        
        {renderContent()}

      </div>
    </DashboardLayout>
  )
}