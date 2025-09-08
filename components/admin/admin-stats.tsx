"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Users, Briefcase, DollarSign, Activity } from "lucide-react"
import type { AdminStats } from "@/lib/api/admin"

interface AdminStatsProps {
  stats: AdminStats
}

export function AdminStatsCards({ stats }: AdminStatsProps) {
  const statCards = [
    {
      title: "Total Users",
      value: stats.totalUsers.toLocaleString(),
      icon: Users,
      description: `${stats.activeUsers} active users`,
    },
    {
      title: "Total Tasks",
      value: stats.totalTasks.toLocaleString(),
      icon: Briefcase,
      description: `${stats.completedTasks} completed`,
    },
    {
      title: "Total Bids",
      value: stats.totalBids.toLocaleString(),
      icon: Activity,
      description: "All time bids",
    },
    {
      title: "Total Revenue",
      value: `$${stats.totalRevenue.toLocaleString()}`,
      icon: DollarSign,
      description: "Platform revenue",
    },
  ]

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {statCards.map((stat, index) => (
        <Card key={index} className="border-border">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">{stat.title}</CardTitle>
            <stat.icon className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{stat.value}</div>
            <p className="text-xs text-muted-foreground mt-1">{stat.description}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
