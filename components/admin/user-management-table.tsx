"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { MoreHorizontal, Shield, ShieldOff, Trash2 } from "lucide-react"
import { type UserManagement, adminApi } from "@/lib/api/admin"
import { toast } from "@/hooks/use-toast"

interface UserManagementTableProps {
  users: UserManagement[]
  onUserUpdate: () => void
}

export function UserManagementTable({ users, onUserUpdate }: UserManagementTableProps) {
  const [loading, setLoading] = useState<number | null>(null)

  const handleStatusUpdate = async (userId: number, newStatus: "ACTIVE" | "SUSPENDED") => {
    setLoading(userId)
    try {
      await adminApi.updateUserStatus(userId, newStatus)
      onUserUpdate()
      toast({
        title: "User status updated",
        description: `User ${userId} status has been changed to ${newStatus}.`,
      })
    } catch (error) {
      toast({
        title: "Error updating user status",
        description: `Failed to update user ${userId} status.`,
        variant: "destructive",
      })
    } finally {
      setLoading(null)
    }
  }

  const handleDeleteUser = async (userId: number) => {
    setLoading(userId)
    try {
      await adminApi.deleteUser(userId)
      onUserUpdate()
      toast({
        title: "User deleted",
        description: `User ${userId} has been deleted.`,
      })
    } catch (error) {
      toast({
        title: "Error deleting user",
        description: `Failed to delete user ${userId}.`,
        variant: "destructive",
      })
    } finally {
      setLoading(null)
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "ACTIVE":
        return <Badge className="bg-green-50 text-green-700 hover:bg-green-50 border-green-200">Active</Badge>
      case "SUSPENDED":
        return <Badge className="bg-red-50 text-red-700 hover:bg-red-50 border-red-200">Suspended</Badge>
      case "PENDING":
        return <Badge className="bg-yellow-50 text-yellow-700 hover:bg-yellow-50 border-yellow-200">Pending</Badge>
      default:
        return <Badge variant="secondary">{status}</Badge>
    }
  }

  const getRoleBadge = (role: string) => {
    switch (role) {
      case "ADMIN":
        return <Badge className="bg-purple-50 text-purple-700 hover:bg-purple-50 border-purple-200">Admin</Badge>
      case "CLIENT":
        return <Badge className="bg-blue-50 text-blue-700 hover:bg-blue-50 border-blue-200">Client</Badge>
      case "FREELANCER":
        return <Badge className="bg-cyan-50 text-cyan-700 hover:bg-cyan-50 border-cyan-200">Freelancer</Badge>
      default:
        return <Badge variant="secondary">{role}</Badge>
    }
  }

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/50">
            <TableHead className="font-semibold text-foreground">User</TableHead>
            <TableHead className="font-semibold text-foreground">Role</TableHead>
            <TableHead className="font-semibold text-foreground">Status</TableHead>
            <TableHead className="font-semibold text-foreground">Created</TableHead>
            <TableHead className="font-semibold text-foreground">Last Login</TableHead>
            <TableHead className="w-[70px]"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {users.map((user) => (
            <TableRow key={user.id} className="hover:bg-muted/50">
              <TableCell>
                <div>
                  <div className="font-medium text-foreground">{user.fullName}</div>
                  <div className="text-sm text-muted-foreground">{user.email}</div>
                  <div className="text-xs text-muted-foreground/70">@{user.username}</div>
                </div>
              </TableCell>
              <TableCell>{getRoleBadge(user.role)}</TableCell>
              <TableCell>{getStatusBadge(user.status)}</TableCell>
              <TableCell className="text-sm text-muted-foreground">
                {new Date(user.createdAt).toLocaleDateString()}
              </TableCell>
              <TableCell className="text-sm text-muted-foreground">
                {user.lastLogin ? new Date(user.lastLogin).toLocaleDateString() : "Never"}
              </TableCell>
              <TableCell>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="h-8 w-8 p-0" disabled={loading === user.id}>
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    {user.status === "ACTIVE" ? (
                      <DropdownMenuItem
                        onClick={() => handleStatusUpdate(user.id, "SUSPENDED")}
                        className="text-red-600"
                      >
                        <ShieldOff className="mr-2 h-4 w-4" />
                        Suspend User
                      </DropdownMenuItem>
                    ) : (
                      <DropdownMenuItem
                        onClick={() => handleStatusUpdate(user.id, "ACTIVE")}
                        className="text-green-600"
                      >
                        <Shield className="mr-2 h-4 w-4" />
                        Activate User
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuItem onClick={() => handleDeleteUser(user.id)} className="text-red-600">
                      <Trash2 className="mr-2 h-4 w-4" />
                      Delete User
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
