"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { AdminStatsCards } from "@/components/admin/admin-stats"
import { UserManagementTable } from "@/components/admin/user-management-table"
import { type AdminStats, type UserManagement, adminApi } from "@/lib/api/admin"
import { authService } from "@/lib/auth"
import { Search, Users, Settings } from "lucide-react"
import { toast } from "@/hooks/use-toast"

export default function AdminDashboard() {
  const router = useRouter()
  const [stats, setStats] = useState<AdminStats | null>(null)
  const [users, setUsers] = useState<UserManagement[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [currentPage, setCurrentPage] = useState(0)
  const [totalUsers, setTotalUsers] = useState(0)

  useEffect(() => {
    // Check if user is admin
    const role = authService.getRole()
    if (role !== "ADMIN") {
      router.push("/dashboard")
      return
    }

    loadData()
  }, [router, currentPage])

  const loadData = async () => {
    try {
      setLoading(true)
      const [statsData, usersData] = await Promise.all([adminApi.getStats(), adminApi.getUsers(currentPage, 10)])

      setStats(statsData)
      setUsers(usersData.content)
      setTotalUsers(usersData.totalElements)
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load admin data",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const filteredUsers = users.filter(
    (user) =>
      user.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.username.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  if (loading && !stats) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-600 mx-auto"></div>
          <p className="mt-2 text-slate-600">Loading admin dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="border-b border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-3">
              <Settings className="h-6 w-6 text-cyan-600" />
              <h1 className="text-xl font-semibold text-slate-900">Admin Dashboard</h1>
            </div>
            <Button onClick={() => router.push("/dashboard")} variant="outline" className="border-slate-300">
              Back to Dashboard
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-8">
          {/* Stats Cards */}
          {stats && <AdminStatsCards stats={stats} />}

          {/* User Management */}
          <Card className="border-slate-200">
            <CardHeader className="border-b border-slate-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Users className="h-5 w-5 text-cyan-600" />
                  <CardTitle className="text-slate-900">User Management</CardTitle>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <Input
                      placeholder="Search users..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10 w-64 border-slate-300"
                    />
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              {filteredUsers.length > 0 ? (
                <UserManagementTable users={filteredUsers} onUserUpdate={loadData} />
              ) : (
                <div className="p-8 text-center">
                  <Users className="h-12 w-12 text-slate-300 mx-auto mb-4" />
                  <p className="text-slate-500">
                    {searchTerm ? "No users found matching your search." : "No users found."}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Pagination */}
          {totalUsers > 10 && (
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-600">
                Showing {currentPage * 10 + 1} to {Math.min((currentPage + 1) * 10, totalUsers)} of {totalUsers} users
              </p>
              <div className="flex space-x-2">
                <Button
                  variant="outline"
                  onClick={() => setCurrentPage(Math.max(0, currentPage - 1))}
                  disabled={currentPage === 0}
                  className="border-slate-300"
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setCurrentPage(currentPage + 1)}
                  disabled={(currentPage + 1) * 10 >= totalUsers}
                  className="border-slate-300"
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
