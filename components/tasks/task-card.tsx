"use client"

import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import type { Task } from "@/lib/api/tasks"
import { DollarSign, User } from "lucide-react"

interface TaskCardProps {
  task: Task
  onView?: (task: Task) => void
  onEdit?: (task: Task) => void
  onDelete?: (task: Task) => void
  showActions?: boolean
}

export function TaskCard({ task, onView, onEdit, onDelete, showActions = true }: TaskCardProps) {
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

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader>
        <div className="flex items-start justify-between">
          <CardTitle className="text-lg line-clamp-2">{task.title}</CardTitle>
          <Badge className={getStatusColor(task.status)}>{task.status.replace("_", " ")}</Badge>
        </div>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground text-sm line-clamp-3 mb-4">{task.description}</p>
        <div className="flex items-center space-x-4 text-sm text-muted-foreground">
          <div className="flex items-center">
            <DollarSign className="mr-1 h-4 w-4" />
            <span>${task.budget.toLocaleString()}</span>
          </div>
          <div className="flex items-center">
            <User className="mr-1 h-4 w-4" />
            <span>Client #{task.createdByClient}</span>
          </div>
        </div>
      </CardContent>
      {showActions && (
        <CardFooter className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => onView?.(task)}>
            View Details
          </Button>
          <Button variant="outline" size="sm" onClick={() => onEdit?.(task)}>
            Edit
          </Button>
          <Button variant="destructive" size="sm" onClick={() => onDelete?.(task)}>
            Delete
          </Button>
        </CardFooter>
      )}
    </Card>
  )
}
