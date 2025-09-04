"use client"

import { useState, useEffect, useContext, createContext, type ReactNode } from "react"
import { authService, type User } from "@/lib/auth"

interface AuthContextType {
  user: User | null
  loading: boolean
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>
  register: (userData: {
    username: string
    email: string
    password: string
    fullName: string
    bio: string
    role: "CLIENT" | "FREELANCER"
  }) => Promise<{ success: boolean; error?: string }>
  verifyOtp: (email: string, otp: string) => Promise<{ success: boolean; error?: string }>
  logout: () => void
  isAuthenticated: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const initAuth = async () => {
      if (authService.isAuthenticated()) {
        try {
          const currentUser = await authService.getCurrentUser()
          setUser(currentUser)
        } catch (error) {
          console.error("Failed to get current user:", error)
          authService.logout()
        }
      }
      setLoading(false)
    }

    initAuth()
  }, [])

  const login = async (email: string, password: string) => {
    const result = await authService.login(email, password)
    if (result.success) {
      const currentUser = await authService.getCurrentUser()
      setUser(currentUser)
    }
    return result
  }

  const register = async (userData: {
    username: string
    email: string
    password: string
    fullName: string
    bio: string
    role: "CLIENT" | "FREELANCER"
  }) => {
    return await authService.register(userData)
  }

  const verifyOtp = async (email: string, otp: string) => {
    return await authService.verifyOtp(email, otp)
  }

  const logout = () => {
    authService.logout()
    setUser(null)
  }

  const value = {
    user,
    loading,
    login,
    register,
    verifyOtp,
    logout,
    isAuthenticated: !!user,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
