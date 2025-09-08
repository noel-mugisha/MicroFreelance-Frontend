"use client"

import { useEffect, useState } from "react"
import { useRouter, useParams } from "next/navigation"
import { useAuth } from "@/hooks/use-auth"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { ChatWindow } from "@/components/chat/chat-window"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { taskService, type Task } from "@/lib/api/tasks"
import { ArrowLeft, Loader2, AlertCircle, MessageSquare } from "lucide-react"

// Loading Skeleton for the chat page
const ChatPageSkeleton = () => (
    <div className="space-y-6 animate-pulse">
        <div className="flex items-center space-x-4">
            <Skeleton className="h-9 w-44 rounded-md" />
            <div>
                <Skeleton className="h-8 w-40" />
                <Skeleton className="h-4 w-64 mt-2" />
            </div>
        </div>
        <Card className="h-[600px] flex flex-col">
            <div className="p-4 border-b">
                <div className="flex items-center justify-between">
                    <Skeleton className="h-6 w-32" />
                    <Skeleton className="h-6 w-24 rounded-md" />
                </div>
            </div>
            <div className="flex-1 p-4 space-y-4">
                <div className="flex justify-start"><Skeleton className="h-10 w-2/3 rounded-lg" /></div>
                <div className="flex justify-end"><Skeleton className="h-12 w-1/2 rounded-lg" /></div>
                <div className="flex justify-start"><Skeleton className="h-8 w-1/3 rounded-lg" /></div>
            </div>
            <div className="p-4 border-t flex gap-2">
                <Skeleton className="h-9 flex-1 rounded-md" />
                <Skeleton className="h-9 w-12 rounded-md" />
            </div>
        </Card>
    </div>
)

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

    if (user && !isNaN(taskId)) {
      loadTask()
    } else if (isNaN(taskId)) {
      setError("Invalid Task ID provided.")
      setLoadingTask(false)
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
        setError("The requested task could not be found.")
      }
    } catch (err) {
      setError("An error occurred while loading the task details.")
    } finally {
      setLoadingTask(false)
    }
  }

  const handleBack = () => {
    router.push("/dashboard/messages")
  }

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (loadingTask) {
      return (
          <DashboardLayout>
              <ChatPageSkeleton />
          </DashboardLayout>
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
          {task && (
            <div>
              <h1 className="text-2xl font-bold">Project Chat</h1>
              <p className="text-muted-foreground">
                Discussing: <span className="font-medium text-foreground">{task.title}</span>
              </p>
            </div>
          )}
        </div>

        {error ? (
          <Card className="border-dashed shadow-none">
            <CardContent className="p-12 text-center">
                <div className="mx-auto h-14 w-14 bg-destructive/10 rounded-full flex items-center justify-center mb-4">
                    <AlertCircle className="h-7 w-7 text-destructive" />
                </div>
                <h3 className="text-xl font-semibold text-destructive mb-2">Could Not Load Chat</h3>
                <p className="text-muted-foreground">{error}</p>
            </CardContent>
          </Card>
        ) : task ? (
           <ChatWindow taskId={taskId} taskTitle={task.title} />
        ) : null}
      </div>
    </DashboardLayout>
  )
}