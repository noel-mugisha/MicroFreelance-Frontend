"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { bidService } from "@/lib/api/bids"
import type { Task } from "@/lib/api/tasks"
import { Loader2, Send } from "lucide-react"

interface CreateBidDialogProps {
  task: Task
  onBidCreated?: () => void
}

export function CreateBidDialog({ task, onBidCreated }: CreateBidDialogProps) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [formData, setFormData] = useState({
    amount: 0,
    proposal: "",
    timeline: "",
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")

    const result = await bidService.createBid(task.id, { amount: formData.amount })

    if (result.success) {
      setOpen(false)
      setFormData({ amount: 0, proposal: "", timeline: "" })
      onBidCreated?.()
    } else {
      setError(result.error || "Failed to submit bid")
    }

    setLoading(false)
  }

  const handleInputChange = (field: string, value: string | number) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Send className="mr-2 h-4 w-4" />
          Submit Bid
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[525px]">
        <DialogHeader>
          <DialogTitle>Submit Your Bid</DialogTitle>
          <DialogDescription>
            Submit a competitive bid for "{task.title}". Make sure to highlight your expertise and provide a clear
            timeline.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <div className="space-y-2">
              <Label htmlFor="amount">Your Bid Amount ($)</Label>
              <Input
                id="amount"
                type="number"
                min="0"
                step="0.01"
                value={formData.amount}
                onChange={(e) => handleInputChange("amount", Number.parseFloat(e.target.value) || 0)}
                placeholder="Enter your bid amount"
                required
              />
              <p className="text-xs text-muted-foreground">Client's budget: ${task.budget.toLocaleString()}</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="proposal">Proposal</Label>
              <Textarea
                id="proposal"
                value={formData.proposal}
                onChange={(e) => handleInputChange("proposal", e.target.value)}
                placeholder="Explain your approach, relevant experience, and why you're the best fit for this project..."
                rows={4}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="timeline">Estimated Timeline</Label>
              <Input
                id="timeline"
                value={formData.timeline}
                onChange={(e) => handleInputChange("timeline", e.target.value)}
                placeholder="e.g., 2 weeks, 1 month"
                required
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Submit Bid
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
