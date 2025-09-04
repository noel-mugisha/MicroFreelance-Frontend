"use client"

import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import type { Milestone } from "@/lib/api/milestones"
import { CheckCircle, Clock, AlertCircle, XCircle } from "lucide-react"

interface MilestoneCardProps {
  milestone: Milestone
  onUpdateStatus?: (milestone: Milestone, status: string) => void
  showActions?: boolean
  isClient?: boolean
}

export function MilestoneCard({ milestone, onUpdateStatus, showActions = true, isClient = false }: MilestoneCardProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case "PENDING":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300"
      case "IN_REVIEW":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300"
      case "APPROVED":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300"
      case "REVISION_REQUESTED":
        return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300"
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300"
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "PENDING":
        return <Clock className="h-4 w-4" />
      case "IN_REVIEW":
        return <AlertCircle className="h-4 w-4" />
      case "APPROVED":
        return <CheckCircle className="h-4 w-4" />
      case "REVISION_REQUESTED":
        return <XCircle className="h-4 w-4" />
      default:
        return <Clock className="h-4 w-4" />
    }
  }

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader>
        <div className="flex items-start justify-between">
          <CardTitle className="text-lg line-clamp-2">{milestone.title}</CardTitle>
          <Badge className={getStatusColor(milestone.status)}>
            <div className="flex items-center space-x-1">
              {getStatusIcon(milestone.status)}
              <span>{milestone.status.replace("_", " ")}</span>
            </div>
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-sm text-muted-foreground">
          <p>Milestone ID: #{milestone.id}</p>
          <p>Task ID: #{milestone.taskId}</p>
        </div>
      </CardContent>
      {showActions && isClient && (
        <CardFooter className="flex gap-2">
          {milestone.status === "IN_REVIEW" && (
            <>
              <Button variant="default" size="sm" onClick={() => onUpdateStatus?.(milestone, "APPROVED")}>
                <CheckCircle className="mr-1 h-4 w-4" />
                Approve
              </Button>
              <Button variant="outline" size="sm" onClick={() => onUpdateStatus?.(milestone, "REVISION_REQUESTED")}>
                <XCircle className="mr-1 h-4 w-4" />
                Request Revision
              </Button>
            </>
          )}
          {milestone.status === "PENDING" && (
            <Button variant="outline" size="sm" onClick={() => onUpdateStatus?.(milestone, "IN_REVIEW")}>
              <AlertCircle className="mr-1 h-4 w-4" />
              Mark for Review
            </Button>
          )}
        </CardFooter>
      )}
      {showActions && !isClient && (
        <CardFooter className="flex gap-2">
          {milestone.status === "PENDING" && (
            <Button variant="default" size="sm" onClick={() => onUpdateStatus?.(milestone, "IN_REVIEW")}>
              <AlertCircle className="mr-1 h-4 w-4" />
              Submit for Review
            </Button>
          )}
          {milestone.status === "REVISION_REQUESTED" && (
            <Button variant="default" size="sm" onClick={() => onUpdateStatus?.(milestone, "IN_REVIEW")}>
              <CheckCircle className="mr-1 h-4 w-4" />
              Resubmit
            </Button>
          )}
        </CardFooter>
      )}
    </Card>
  )
}
