"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import type { Milestone } from "@/lib/api/milestones"
import { CheckCircle, Clock, AlertCircle, XCircle } from "lucide-react"

interface MilestoneProgressProps {
  milestones: Milestone[]
}

export function MilestoneProgress({ milestones }: MilestoneProgressProps) {
  const totalMilestones = milestones.length
  const completedMilestones = milestones.filter((m) => m.status === "APPROVED").length
  const inReviewMilestones = milestones.filter((m) => m.status === "IN_REVIEW").length
  const pendingMilestones = milestones.filter((m) => m.status === "PENDING").length
  const revisionMilestones = milestones.filter((m) => m.status === "REVISION_REQUESTED").length

  const progressPercentage = totalMilestones > 0 ? (completedMilestones / totalMilestones) * 100 : 0

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <CheckCircle className="mr-2 h-5 w-5" />
          Project Progress
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span>Overall Progress</span>
            <span>{Math.round(progressPercentage)}%</span>
          </div>
          <Progress value={progressPercentage} className="h-2" />
          <p className="text-xs text-muted-foreground">
            {completedMilestones} of {totalMilestones} milestones completed
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="flex items-center space-x-2">
            <CheckCircle className="h-4 w-4 text-green-600" />
            <span>Approved: {completedMilestones}</span>
          </div>
          <div className="flex items-center space-x-2">
            <AlertCircle className="h-4 w-4 text-blue-600" />
            <span>In Review: {inReviewMilestones}</span>
          </div>
          <div className="flex items-center space-x-2">
            <Clock className="h-4 w-4 text-yellow-600" />
            <span>Pending: {pendingMilestones}</span>
          </div>
          <div className="flex items-center space-x-2">
            <XCircle className="h-4 w-4 text-red-600" />
            <span>Revision: {revisionMilestones}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
