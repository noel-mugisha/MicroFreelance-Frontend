"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/hooks/use-auth"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Skeleton } from "@/components/ui/skeleton"
import { taskService, type Task } from "@/lib/api/tasks"
import { MessageSquare, Loader2, AlertCircle, ArrowRight, Briefcase } from "lucide-react"

// Skeleton Card for loading state
const TaskCardSkeleton = () => (
    <Card className="shadow-sm">
        <CardHeader>
            <div className="flex items-start justify-between">
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-6 w-24 rounded-full" />
            </div>
            <Skeleton className="h-4 w-full mt-2" />
            <Skeleton className="h-4 w-2/3 mt-1" />
        </CardHeader>
        <CardContent>
            <div className="flex items-center justify-between">
                <Skeleton className="h-5 w-28" />
                <Skeleton className="h-9 w-32 rounded-md" />
            </div>
        </CardContent>
    </Card>
);

export default function MessagesPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [tasks, setTasks] = useState<Task[]>([])
  const [loadingTasks, setLoadingTasks] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    if (!loading && !user) {
      router.push("/auth")
      return
    }

    if (user) {
      loadTasks()
    }
  }, [user, loading, router])

  const loadTasks = async () => {
    setLoadingTasks(true)
    setError("")
    try {
      const fetchedTasks = await taskService.getTasks()
      // Filter tasks that are in progress
      const activeTasks = fetchedTasks.filter((task) => task.status === "IN_PROGRESS")
      setTasks(activeTasks)
    } catch (err) {
      setError("Failed to load your project conversations.")
    } finally {
      setLoadingTasks(false)
    }
  }

  const handleOpenChat = (taskId: number) => {
    router.push(`/dashboard/messages/${taskId}`)
  }

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary"></div>
      </div>
    )
  }

  const getStatusBadge = (status: string) => {
     switch (status) {
      case "IN_PROGRESS":
        return <Badge variant="default" className="bg-blue-500/10 text-blue-600 border-blue-500/20">In Progress</Badge>
      case "OPEN":
        return <Badge variant="secondary">Open</Badge>
      default:
        return <Badge variant="outline">{status.replace("_", " ")}</Badge>
    }
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <MessageSquare className="h-7 w-7 text-primary" />
            Messages
          </h1>
          <p className="text-muted-foreground">
            Communicate with {user.role === "CLIENT" ? "freelancers" : "clients"} on your active projects.
          </p>
        </div>

        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {loadingTasks ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({length: 3}).map((_, i) => <TaskCardSkeleton key={i} />)}
          </div>
        ) : tasks.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {tasks.map((task, i) => (
              <Card 
                key={task.id} 
                className="group cursor-pointer overflow-hidden shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 animate-in fade-in-0 slide-in-from-bottom-5" 
                onClick={() => handleOpenChat(task.id)}
                style={{animationDelay: `${i*75}ms`, animationFillMode: 'backwards'}}
              >
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <CardTitle className="text-lg line-clamp-2 pr-4">{task.title}</CardTitle>
                    {getStatusBadge(task.status)}
                  </div>
                  <CardDescription className="line-clamp-2 pt-1">{task.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between text-sm">
                    <div className="font-medium text-muted-foreground">Budget: <span className="text-foreground">${task.budget.toLocaleString()}</span></div>
                    <div className="flex items-center text-primary opacity-0 group-hover:opacity-100 transition-opacity">
                      Open Chat
                      <ArrowRight className="ml-1 h-4 w-4" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="border-dashed shadow-none">
            <CardContent className="text-center p-12">
              <div className="mx-auto h-14 w-14 bg-muted rounded-full flex items-center justify-center mb-4">
                <MessageSquare className="h-7 w-7 text-muted-foreground" />
              </div>
              <h3 className="text-xl font-semibold mb-2">No Active Conversations</h3>
              <p className="text-muted-foreground mb-6 max-w-sm mx-auto">
                {user.role === "CLIENT"
                  ? "Once you accept a bid on a project, you can start communicating here."
                  : "When a client accepts your bid, your project conversation will appear here."}
              </p>
              <Button variant="default" onClick={() => router.push("/dashboard/tasks")}>
                <Briefcase className="mr-2 h-4 w-4" />
                {user.role === "CLIENT" ? "Post a New Task" : "Browse Tasks"}
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  )
}