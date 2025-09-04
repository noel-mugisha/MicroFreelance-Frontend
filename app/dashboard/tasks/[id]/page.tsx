"use client"

import { useEffect, useState } from "react"
import { useRouter, useParams } from "next/navigation"
import { useAuth } from "@/hooks/use-auth"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { TaskDetailView } from "@/components/tasks/task-detail-view"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { taskService, type Task } from "@/lib/api/tasks"
import { Loader2, AlertCircle } from "lucide-react"

export default function TaskDetailPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const params = useParams()
  const taskId = Number(params.id)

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
    router.push("/dashboard/tasks")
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
      {loadingTask ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      ) : error ? (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : task ? (
        <TaskDetailView task={task} onBack={handleBack} />
      ) : null}
    </DashboardLayout>
  )
}
