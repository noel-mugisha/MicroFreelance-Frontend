"use client"

import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Search } from "lucide-react"

interface TaskFiltersProps {
  searchTerm: string
  onSearchChange: (value: string) => void
  statusFilter: string
  onStatusChange: (value: string) => void
  budgetRange: { min: number; max: number }
  onBudgetChange: (range: { min: number; max: number }) => void
}

export function TaskFilters({
  searchTerm,
  onSearchChange,
  statusFilter,
  onStatusChange,
  budgetRange,
  onBudgetChange,
}: TaskFiltersProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Filter Tasks</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="search">Search Tasks</Label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              id="search"
              placeholder="Search by title or description..."
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="status">Status</Label>
          <Select value={statusFilter} onValueChange={onStatusChange}>
            <SelectTrigger>
              <SelectValue placeholder="All statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="OPEN">Open</SelectItem>
              <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
              <SelectItem value="COMPLETED">Completed</SelectItem>
              <SelectItem value="CANCELLED">Cancelled</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label>Budget Range</Label>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <Label htmlFor="minBudget" className="text-xs">
                Min ($)
              </Label>
              <Input
                id="minBudget"
                type="number"
                min="0"
                placeholder="0"
                value={budgetRange.min || ""}
                onChange={(e) =>
                  onBudgetChange({
                    ...budgetRange,
                    min: Number.parseFloat(e.target.value) || 0,
                  })
                }
              />
            </div>
            <div>
              <Label htmlFor="maxBudget" className="text-xs">
                Max ($)
              </Label>
              <Input
                id="maxBudget"
                type="number"
                min="0"
                placeholder="No limit"
                value={budgetRange.max || ""}
                onChange={(e) =>
                  onBudgetChange({
                    ...budgetRange,
                    max: Number.parseFloat(e.target.value) || 0,
                  })
                }
              />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
