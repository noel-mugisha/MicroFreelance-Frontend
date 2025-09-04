"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/hooks/use-auth"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { TaskCard } from "@/components/tasks/task-card"
import { CreateTaskDialog } from "@/components/tasks/create-task-dialog"
import { TaskFilters } from "@/components/tasks/task-filters"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { taskService, type Task } from "@/lib/api/tasks"
import { Loader2, AlertCircle } from "lucide-react"

export default function TasksPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [tasks, setTasks] = useState<Task[]>([])
  const [filteredTasks, setFilteredTasks] = useState<Task[]>([])
  const [loadingTasks, setLoadingTasks] = useState(true)
  const [error, setError] = useState("")

  // Filter states
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [budgetRange, setBudgetRange] = useState({ min: 0, max: 0 })

  useEffect(() => {
    if (!loading && !user) {
      router.push("/auth")
      return
    }

    if (user) {
      loadTasks()
    }
  }, [user, loading, router])

  useEffect(() => {
    filterTasks()
  }, [tasks, searchTerm, statusFilter, budgetRange])

  const loadTasks = async () => {
    setLoadingTasks(true)
    setError("")
    try {
      const fetchedTasks = await taskService.getTasks()
      setTasks(fetchedTasks)
    } catch (err) {
      setError("Failed to load tasks")
    }
    setLoadingTasks(false)
  }

  const filterTasks = () => {
    let filtered = [...tasks]

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(
        (task) =>
          task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          task.description.toLowerCase().includes(searchTerm.toLowerCase()),
      )
    }

    // Status filter
    if (statusFilter !== "all") {
      filtered = filtered.filter((task) => task.status === statusFilter)
    }

    // Budget filter
    if (budgetRange.min > 0) {
      filtered = filtered.filter((task) => task.budget >= budgetRange.min)
    }
    if (budgetRange.max > 0) {
      filtered = filtered.filter((task) => task.budget <= budgetRange.max)
    }

    setFilteredTasks(filtered)
  }

  const handleTaskCreated = () => {
    loadTasks()
  }

  const handleViewTask = (task: Task) => {
    router.push(`/dashboard/tasks/${task.id}`)
  }

  const handleEditTask = (task: Task) => {
    router.push(`/dashboard/tasks/${task.id}/edit`)
  }

  const handleDeleteTask = async (task: Task) => {
    if (confirm("Are you sure you want to delete this task?")) {
      const result = await taskService.deleteTask(task.id)
      if (result.success) {
        loadTasks()
      } else {
        setError(result.error || "Failed to delete task")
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

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Tasks</h1>
            <p className="text-muted-foreground">
              {user.role === "CLIENT"
                ? "Manage your posted tasks and track progress"
                : "Browse available tasks and submit bids"}
            </p>
          </div>
          {user.role === "CLIENT" && <CreateTaskDialog onTaskCreated={handleTaskCreated} />}
        </div>

        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <div className="grid lg:grid-cols-4 gap-6">
          {/* Filters Sidebar */}
          <div className="lg:col-span-1">
            <TaskFilters
              searchTerm={searchTerm}
              onSearchChange={setSearchTerm}
              statusFilter={statusFilter}
              onStatusChange={setStatusFilter}
              budgetRange={budgetRange}
              onBudgetChange={setBudgetRange}
            />
          </div>

          {/* Tasks Grid */}
          <div className="lg:col-span-3">
            {loadingTasks ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin" />
              </div>
            ) : filteredTasks.length > 0 ? (
              <div className="grid gap-4 md:grid-cols-2">
                {filteredTasks.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    onView={handleViewTask}
                    onEdit={user.role === "CLIENT" ? handleEditTask : undefined}
                    onDelete={user.role === "CLIENT" ? handleDeleteTask : undefined}
                    showActions={true}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="mx-auto h-12 w-12 bg-muted rounded-full flex items-center justify-center mb-4">
                  <AlertCircle className="h-6 w-6 text-muted-foreground" />
                </div>
                <h3 className="text-lg font-medium mb-2">No tasks found</h3>
                <p className="text-muted-foreground mb-4">
                  {searchTerm || statusFilter !== "all" || budgetRange.min > 0 || budgetRange.max > 0
                    ? "Try adjusting your filters to see more results."
                    : user.role === "CLIENT"
                      ? "You haven't posted any tasks yet."
                      : "No tasks are currently available."}
                </p>
                {user.role === "CLIENT" && !searchTerm && statusFilter === "all" && (
                  <CreateTaskDialog onTaskCreated={handleTaskCreated} />
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
