"use client"

import { useEffect, useState } from "react"
import { useRouter, useParams } from "next/navigation"
import { useAuth } from "@/hooks/use-auth"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { MilestoneCard } from "@/components/milestones/milestone-card"
import { CreateMilestoneDialog } from "@/components/milestones/create-milestone-dialog"
import { MilestoneProgress } from "@/components/milestones/milestone-progress"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { taskService, type Task } from "@/lib/api/tasks"
import { milestoneService, type Milestone } from "@/lib/api/milestones"
import { Loader2, AlertCircle, ArrowLeft, Target } from "lucide-react"

export default function TaskMilestonesPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const params = useParams()
  const taskId = Number(params.id)

  const [task, setTask] = useState<Task | null>(null)
  const [milestones, setMilestones] = useState<Milestone[]>([])
  const [loadingData, setLoadingData] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    if (!loading && !user) {
      router.push("/auth")
      return
    }

    if (user && taskId) {
      loadData()
    }
  }, [user, loading, router, taskId])

  const loadData = async () => {
    setLoadingData(true)
    setError("")
    try {
      const [fetchedTask, fetchedMilestones] = await Promise.all([
        taskService.getTask(taskId),
        milestoneService.getMilestonesForTask(taskId),
      ])

      if (fetchedTask) {
        setTask(fetchedTask)
        setMilestones(fetchedMilestones)
      } else {
        setError("Task not found")
      }
    } catch (err) {
      setError("Failed to load data")
    }
    setLoadingData(false)
  }

  const handleMilestoneCreated = () => {
    loadData()
  }

  const handleUpdateMilestoneStatus = async (milestone: Milestone, status: string) => {
    const result = await milestoneService.updateMilestone(milestone.id, { status })
    if (result.success) {
      loadData()
    } else {
      setError(result.error || "Failed to update milestone")
    }
  }

  const handleBack = () => {
    router.push(`/dashboard/tasks/${taskId}`)
  }

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  const isClient = user.role === "CLIENT"
  const pendingMilestones = milestones.filter((m) => m.status === "PENDING")
  const inReviewMilestones = milestones.filter((m) => m.status === "IN_REVIEW")
  const approvedMilestones = milestones.filter((m) => m.status === "APPROVED")
  const revisionMilestones = milestones.filter((m) => m.status === "REVISION_REQUESTED")

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button variant="outline" onClick={handleBack}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Task
            </Button>
            <div>
              <h1 className="text-3xl font-bold">Milestones</h1>
              <p className="text-muted-foreground">{task?.title && `Track progress for "${task.title}"`}</p>
            </div>
          </div>
          {isClient && <CreateMilestoneDialog taskId={taskId} onMilestoneCreated={handleMilestoneCreated} />}
        </div>

        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {loadingData ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin" />
          </div>
        ) : (
          <div className="space-y-6">
            {/* Progress Overview */}
            <MilestoneProgress milestones={milestones} />

            {/* Milestones Tabs */}
            <Tabs defaultValue="all" className="space-y-4">
              <TabsList>
                <TabsTrigger value="all">All ({milestones.length})</TabsTrigger>
                <TabsTrigger value="pending">Pending ({pendingMilestones.length})</TabsTrigger>
                <TabsTrigger value="review">In Review ({inReviewMilestones.length})</TabsTrigger>
                <TabsTrigger value="approved">Approved ({approvedMilestones.length})</TabsTrigger>
                <TabsTrigger value="revision">Revision ({revisionMilestones.length})</TabsTrigger>
              </TabsList>

              <TabsContent value="all" className="space-y-4">
                {milestones.length > 0 ? (
                  <div className="grid gap-4 md:grid-cols-2">
                    {milestones.map((milestone) => (
                      <MilestoneCard
                        key={milestone.id}
                        milestone={milestone}
                        onUpdateStatus={handleUpdateMilestoneStatus}
                        showActions={true}
                        isClient={isClient}
                      />
                    ))}
                  </div>
                ) : (
                  <Card>
                    <CardContent className="text-center py-8">
                      <div className="mx-auto h-12 w-12 bg-muted rounded-full flex items-center justify-center mb-4">
                        <Target className="h-6 w-6 text-muted-foreground" />
                      </div>
                      <h3 className="text-lg font-medium mb-2">No milestones yet</h3>
                      <p className="text-muted-foreground mb-4">
                        {isClient
                          ? "Create milestones to track project progress and deliverables."
                          : "The client hasn't created any milestones for this task yet."}
                      </p>
                      {isClient && (
                        <CreateMilestoneDialog taskId={taskId} onMilestoneCreated={handleMilestoneCreated} />
                      )}
                    </CardContent>
                  </Card>
                )}
              </TabsContent>

              <TabsContent value="pending" className="space-y-4">
                {pendingMilestones.length > 0 ? (
                  <div className="grid gap-4 md:grid-cols-2">
                    {pendingMilestones.map((milestone) => (
                      <MilestoneCard
                        key={milestone.id}
                        milestone={milestone}
                        onUpdateStatus={handleUpdateMilestoneStatus}
                        showActions={true}
                        isClient={isClient}
                      />
                    ))}
                  </div>
                ) : (
                  <Card>
                    <CardHeader>
                      <CardTitle>No Pending Milestones</CardTitle>
                      <CardDescription>All milestones have been submitted or are in other states.</CardDescription>
                    </CardHeader>
                  </Card>
                )}
              </TabsContent>

              <TabsContent value="review" className="space-y-4">
                {inReviewMilestones.length > 0 ? (
                  <div className="grid gap-4 md:grid-cols-2">
                    {inReviewMilestones.map((milestone) => (
                      <MilestoneCard
                        key={milestone.id}
                        milestone={milestone}
                        onUpdateStatus={handleUpdateMilestoneStatus}
                        showActions={true}
                        isClient={isClient}
                      />
                    ))}
                  </div>
                ) : (
                  <Card>
                    <CardHeader>
                      <CardTitle>No Milestones in Review</CardTitle>
                      <CardDescription>No milestones are currently awaiting review.</CardDescription>
                    </CardHeader>
                  </Card>
                )}
              </TabsContent>

              <TabsContent value="approved" className="space-y-4">
                {approvedMilestones.length > 0 ? (
                  <div className="grid gap-4 md:grid-cols-2">
                    {approvedMilestones.map((milestone) => (
                      <MilestoneCard
                        key={milestone.id}
                        milestone={milestone}
                        onUpdateStatus={handleUpdateMilestoneStatus}
                        showActions={false}
                        isClient={isClient}
                      />
                    ))}
                  </div>
                ) : (
                  <Card>
                    <CardHeader>
                      <CardTitle>No Approved Milestones</CardTitle>
                      <CardDescription>Completed milestones will appear here once approved.</CardDescription>
                    </CardHeader>
                  </Card>
                )}
              </TabsContent>

              <TabsContent value="revision" className="space-y-4">
                {revisionMilestones.length > 0 ? (
                  <div className="grid gap-4 md:grid-cols-2">
                    {revisionMilestones.map((milestone) => (
                      <MilestoneCard
                        key={milestone.id}
                        milestone={milestone}
                        onUpdateStatus={handleUpdateMilestoneStatus}
                        showActions={true}
                        isClient={isClient}
                      />
                    ))}
                  </div>
                ) : (
                  <Card>
                    <CardHeader>
                      <CardTitle>No Milestones Needing Revision</CardTitle>
                      <CardDescription>Milestones requiring revisions will appear here.</CardDescription>
                    </CardHeader>
                  </Card>
                )}
              </TabsContent>
            </Tabs>
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}
