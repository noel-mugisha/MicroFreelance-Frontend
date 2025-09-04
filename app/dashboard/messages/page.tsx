"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/hooks/use-auth"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { taskService, type Task } from "@/lib/api/tasks"
import { MessageSquare, Loader2, AlertCircle, ArrowRight } from "lucide-react"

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
      // Filter tasks that are in progress or have active communication
      const activeTasks = fetchedTasks.filter((task) => task.status === "IN_PROGRESS" || task.status === "OPEN")
      setTasks(activeTasks)
    } catch (err) {
      setError("Failed to load tasks")
    }
    setLoadingTasks(false)
  }

  const handleOpenChat = (taskId: number) => {
    router.push(`/dashboard/messages/${taskId}`)
  }

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold">Messages</h1>
          <p className="text-muted-foreground">
            Communicate with {user.role === "CLIENT" ? "freelancers" : "clients"} on your active projects
          </p>
        </div>

        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {loadingTasks ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin" />
          </div>
        ) : tasks.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {tasks.map((task) => (
              <Card key={task.id} className="hover:shadow-md transition-shadow cursor-pointer">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <CardTitle className="text-lg line-clamp-2">{task.title}</CardTitle>
                    <Badge variant={task.status === "IN_PROGRESS" ? "default" : "secondary"}>
                      {task.status.replace("_", " ")}
                    </Badge>
                  </div>
                  <CardDescription className="line-clamp-2">{task.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <div className="text-sm text-muted-foreground">Budget: ${task.budget.toLocaleString()}</div>
                    <Button variant="outline" size="sm" onClick={() => handleOpenChat(task.id)}>
                      <MessageSquare className="mr-2 h-4 w-4" />
                      Open Chat
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="text-center py-12">
              <div className="mx-auto h-12 w-12 bg-muted rounded-full flex items-center justify-center mb-4">
                <MessageSquare className="h-6 w-6 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-medium mb-2">No active conversations</h3>
              <p className="text-muted-foreground mb-4">
                {user.role === "CLIENT"
                  ? "You don't have any active projects with ongoing communication."
                  : "You don't have any active projects to communicate about."}
              </p>
              <Button variant="outline" onClick={() => router.push("/dashboard/tasks")}>
                {user.role === "CLIENT" ? "Post a Task" : "Browse Tasks"}
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  )
}
