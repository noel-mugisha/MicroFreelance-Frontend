"use client"

import { useEffect, useState } from "react"
import { useRouter, useParams } from "next/navigation"
import { useAuth } from "@/hooks/use-auth"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { ChatWindow } from "@/components/chat/chat-window"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { taskService, type Task } from "@/lib/api/tasks"
import { ArrowLeft, Loader2, AlertCircle } from "lucide-react"

export default function TaskChatPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const params = useParams()
  const taskId = Number(params.taskId)

  const [task, setTask] = useState<Task | null>(null)
  const [loadingTask, setLoadingTask] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    if (!loading && !user) {
      router.push("/auth")
      return
    }

    if (user && taskId) {
      loadTask()
    }
  }, [user, loading, router, taskId])

  const loadTask = async () => {
    setLoadingTask(true)
    setError("")
    try {
      const fetchedTask = await taskService.getTask(taskId)
      if (fetchedTask) {
        setTask(fetchedTask)
      } else {
        setError("Task not found")
      }
    } catch (err) {
      setError("Failed to load task")
    }
    setLoadingTask(false)
  }

  const handleBack = () => {
    router.push("/dashboard/messages")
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
        <div className="flex items-center space-x-4">
          <Button variant="outline" onClick={handleBack}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Messages
          </Button>
          <div>
            <h1 className="text-3xl font-bold">Project Chat</h1>
            {task && <p className="text-muted-foreground">Discussing: {task.title}</p>}
          </div>
        </div>

        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {loadingTask ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin" />
          </div>
        ) : task ? (
          <div className="max-w-4xl mx-auto">
            <ChatWindow taskId={taskId} taskTitle={task.title} />
          </div>
        ) : null}
      </div>
    </DashboardLayout>
  )
}
