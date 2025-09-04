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

  const handleStatusUpdate = async (userId: number, status: "ACTIVE" | "SUSPENDED") => {
    setLoading(userId)
    try {
      await adminApi.updateUserStatus(userId, status)
      toast({
        title: "Success",
        description: `User ${status.toLowerCase()} successfully`,
      })
      onUserUpdate()
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update user status",
        variant: "destructive",
      })
    } finally {
      setLoading(null)
    }
  }

  const handleDeleteUser = async (userId: number) => {
    if (!confirm("Are you sure you want to delete this user?")) return

    setLoading(userId)
    try {
      await adminApi.deleteUser(userId)
      toast({
        title: "Success",
        description: "User deleted successfully",
      })
      onUserUpdate()
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete user",
        variant: "destructive",
      })
    } finally {
      setLoading(null)
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "ACTIVE":
        return <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Active</Badge>
      case "SUSPENDED":
        return <Badge className="bg-red-100 text-red-800 hover:bg-red-100">Suspended</Badge>
      case "PENDING":
        return <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100">Pending</Badge>
      default:
        return <Badge variant="secondary">{status}</Badge>
    }
  }

  const getRoleBadge = (role: string) => {
    switch (role) {
      case "ADMIN":
        return <Badge className="bg-purple-100 text-purple-800 hover:bg-purple-100">Admin</Badge>
      case "CLIENT":
        return <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100">Client</Badge>
      case "FREELANCER":
        return <Badge className="bg-cyan-100 text-cyan-800 hover:bg-cyan-100">Freelancer</Badge>
      default:
        return <Badge variant="secondary">{role}</Badge>
    }
  }

  return (
    <div className="rounded-md border border-slate-200">
      <Table>
        <TableHeader>
          <TableRow className="bg-slate-50">
            <TableHead className="font-semibold text-slate-700">User</TableHead>
            <TableHead className="font-semibold text-slate-700">Role</TableHead>
            <TableHead className="font-semibold text-slate-700">Status</TableHead>
            <TableHead className="font-semibold text-slate-700">Created</TableHead>
            <TableHead className="font-semibold text-slate-700">Last Login</TableHead>
            <TableHead className="w-[70px]"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {users.map((user) => (
            <TableRow key={user.id} className="hover:bg-slate-50">
              <TableCell>
                <div>
                  <div className="font-medium text-slate-900">{user.fullName}</div>
                  <div className="text-sm text-slate-500">{user.email}</div>
                  <div className="text-xs text-slate-400">@{user.username}</div>
                </div>
              </TableCell>
              <TableCell>{getRoleBadge(user.role)}</TableCell>
              <TableCell>{getStatusBadge(user.status)}</TableCell>
              <TableCell className="text-sm text-slate-600">{new Date(user.createdAt).toLocaleDateString()}</TableCell>
              <TableCell className="text-sm text-slate-600">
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
