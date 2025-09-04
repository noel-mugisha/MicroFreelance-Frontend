"use client"

import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import type { Bid } from "@/lib/api/bids"
import { DollarSign, User, Clock } from "lucide-react"

interface BidCardProps {
  bid: Bid
  onAccept?: (bid: Bid) => void
  onReject?: (bid: Bid) => void
  showActions?: boolean
  isClient?: boolean
}

export function BidCard({ bid, onAccept, onReject, showActions = true, isClient = false }: BidCardProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case "PENDING":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300"
      case "ACCEPTED":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300"
      case "REJECTED":
        return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300"
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300"
    }
  }

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader>
        <div className="flex items-start justify-between">
          <CardTitle className="text-lg line-clamp-2">{bid.taskTitle}</CardTitle>
          <Badge className={getStatusColor(bid.status)}>{bid.status}</Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex items-center space-x-4 text-sm text-muted-foreground">
          <div className="flex items-center">
            <User className="mr-1 h-4 w-4" />
            <span>{bid.freelancerEmail}</span>
          </div>
          {bid.amount && (
            <div className="flex items-center">
              <DollarSign className="mr-1 h-4 w-4" />
              <span>${bid.amount.toLocaleString()}</span>
            </div>
          )}
          <div className="flex items-center">
            <Clock className="mr-1 h-4 w-4" />
            <span>Recently submitted</span>
          </div>
        </div>
      </CardContent>
      {showActions && isClient && bid.status === "PENDING" && (
        <CardFooter className="flex gap-2">
          <Button variant="default" size="sm" onClick={() => onAccept?.(bid)}>
            Accept Bid
          </Button>
          <Button variant="outline" size="sm" onClick={() => onReject?.(bid)}>
            Reject
          </Button>
        </CardFooter>
      )}
    </Card>
  )
}
