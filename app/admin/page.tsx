"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { AdminStatsCards } from "@/components/admin/admin-stats"
import { UserManagementTable } from "@/components/admin/user-management-table"
import { type AdminStats, type UserManagement, adminApi } from "@/lib/api/admin"
import { authService } from "@/lib/auth"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Search, Users, Shield, Loader2 } from "lucide-react"
import { toast } from "@/hooks/use-toast"

const PAGE_SIZE = 10

export default function AdminDashboard() {
  const router = useRouter()
  const [stats, setStats] = useState<AdminStats | null>(null)
  const [users, setUsers] = useState<UserManagement[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [currentPage, setCurrentPage] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [totalUsers, setTotalUsers] = useState(0)

  useEffect(() => {
    const role = authService.getRole()
    if (role !== "ADMIN") {
      router.push("/dashboard")
      return
    }
    loadData()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router, currentPage])

  const loadData = async () => {
    try {
      setLoading(true)
      const [statsData, usersData] = await Promise.all([
        adminApi.getStats(),
        adminApi.getUsers(currentPage, PAGE_SIZE),
      ])

      setStats(statsData)
      setUsers(usersData.content)
      setTotalUsers(usersData.totalElements)

      // Compute total pages from totalElements and PAGE_SIZE to avoid relying on a missing property.
      const computedTotalPages = Math.ceil((usersData.totalElements ?? 0) / PAGE_SIZE)
      setTotalPages(computedTotalPages)
    } catch (error) {
      toast({
        title: "Error Loading Data",
        description: "There was a problem fetching admin statistics and user data. Please try again later.",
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

  const handlePreviousPage = () => {
    setCurrentPage((prev) => Math.max(0, prev - 1))
  }

  const handleNextPage = () => {
    setCurrentPage((prev) => Math.min(totalPages - 1, prev + 1))
  }

  if (loading && !stats) {
    // This now correctly uses the dedicated loading component.
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <Shield className="h-7 w-7 text-primary" />
              Admin Dashboard
            </h1>
            <p className="text-muted-foreground">Platform overview and user management.</p>
          </div>
        </div>

        {/* Stats Cards */}
        {stats && <AdminStatsCards stats={stats} />}

        {/* User Management */}
        <Card className="shadow-sm">
          <CardHeader className="border-b">
            <div className="flex items-center justify-between gap-4">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  User Management
                </CardTitle>
                <CardDescription>View, manage, and take action on user accounts.</CardDescription>
              </div>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search users..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 w-64"
                  aria-label="Search users"
                />
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {loading ? (
              <div className="p-8 text-center text-muted-foreground">
                <Loader2 className="h-8 w-8 animate-spin mx-auto mb-2" />
                <p>Loading users...</p>
              </div>
            ) : filteredUsers.length > 0 ? (
              <UserManagementTable users={filteredUsers} onUserUpdate={loadData} />
            ) : (
              <div className="p-12 text-center">
                <Users className="h-12 w-12 text-muted-foreground/50 mx-auto mb-4" />
                <h3 className="text-lg font-medium">No Users Found</h3>
                <p className="text-muted-foreground">
                  {searchTerm ? "No users matched your search query." : "There are no users to display."}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Pagination */}
        {totalUsers > PAGE_SIZE && (
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              Showing page <strong>{currentPage + 1}</strong> of <strong>{totalPages}</strong> ({totalUsers} users)
            </p>
            <div className="flex space-x-2">
              <Button
                variant="outline"
                onClick={handlePreviousPage}
                disabled={currentPage === 0}
              >
                Previous
              </Button>
              <Button
                variant="outline"
                onClick={handleNextPage}
                disabled={currentPage >= Math.max(0, totalPages - 1)}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}
