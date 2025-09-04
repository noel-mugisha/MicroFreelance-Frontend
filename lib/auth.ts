import { jwtDecode } from "jwt-decode"

export interface User {
  id: number
  username: string
  email: string
  role: "CLIENT" | "FREELANCER" | "ADMIN"
  fullName: string
  bio: string
  status: string
}

export interface AuthTokens {
  accessToken: string
  refreshToken: string
}

export interface JwtPayload {
  sub: string
  exp: number
  iat: number
}

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080"

class AuthService {
  private accessToken: string | null = null
  private refreshToken: string | null = null

  constructor() {
    if (typeof window !== "undefined") {
      this.accessToken = localStorage.getItem("accessToken")
      this.refreshToken = localStorage.getItem("refreshToken")
    }
  }

  async login(email: string, password: string): Promise<{ success: boolean; error?: string }> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      })

      const data = await response.json()

      if (response.ok) {
        this.setTokens(data.accessToken, data.refreshToken)
        return { success: true }
      } else {
        return { success: false, error: data.error || "Login failed" }
      }
    } catch (error) {
      return { success: false, error: "Network error" }
    }
  }

  async register(userData: {
    username: string
    email: string
    password: string
    fullName: string
    bio: string
    role: "CLIENT" | "FREELANCER"
  }): Promise<{ success: boolean; error?: string }> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(userData),
      })

      const data = await response.json()

      if (response.ok) {
        return { success: true }
      } else {
        return { success: false, error: data.error || "Registration failed" }
      }
    } catch (error) {
      return { success: false, error: "Network error" }
    }
  }

  async verifyOtp(email: string, otp: string): Promise<{ success: boolean; error?: string }> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/verify-otp`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, otp }),
      })

      const data = await response.json()

      if (response.ok) {
        return { success: true }
      } else {
        return { success: false, error: data.error || "OTP verification failed" }
      }
    } catch (error) {
      return { success: false, error: "Network error" }
    }
  }

  async getCurrentUser(): Promise<User | null> {
    if (!this.accessToken) return null

    try {
      const response = await this.authenticatedFetch("/api/users/me")
      if (response.ok) {
        return await response.json()
      }
    } catch (error) {
      // Authentication errors are handled by the calling components
    }
    return null
  }

  async authenticatedFetch(url: string, options: RequestInit = {}): Promise<Response> {
    const fullUrl = url.startsWith("http") ? url : `${API_BASE_URL}${url}`

    let token = this.accessToken

    // Check if token is expired and refresh if needed
    if (token && this.isTokenExpired(token)) {
      const refreshed = await this.refreshAccessToken()
      if (!refreshed) {
        this.logout()
        throw new Error("Authentication required")
      }
      token = this.accessToken
    }

    return fetch(fullUrl, {
      ...options,
      headers: {
        ...options.headers,
        ...(token && { Authorization: `Bearer ${token}` }),
      },
    })
  }

  private async refreshAccessToken(): Promise<boolean> {
    if (!this.refreshToken) return false

    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/refresh`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ refreshToken: this.refreshToken }),
      })

      if (response.ok) {
        const data = await response.json()
        this.setTokens(data.accessToken, data.refreshToken)
        return true
      }
    } catch (error) {
      // Token refresh failures are handled by logout
    }

    return false
  }

  private isTokenExpired(token: string): boolean {
    try {
      const decoded = jwtDecode<JwtPayload>(token)
      return decoded.exp * 1000 < Date.now()
    } catch {
      return true
    }
  }

  private setTokens(accessToken: string, refreshToken: string) {
    this.accessToken = accessToken
    this.refreshToken = refreshToken

    if (typeof window !== "undefined") {
      localStorage.setItem("accessToken", accessToken)
      localStorage.setItem("refreshToken", refreshToken)
    }
  }

  logout() {
    this.accessToken = null
    this.refreshToken = null

    if (typeof window !== "undefined") {
      localStorage.removeItem("accessToken")
      localStorage.removeItem("refreshToken")
    }
  }

  isAuthenticated(): boolean {
    return !!this.accessToken && !this.isTokenExpired(this.accessToken)
  }

  getRole(): string | null {
    if (!this.accessToken) return null

    try {
      const decoded = jwtDecode<JwtPayload & { role?: string }>(this.accessToken)
      return decoded.role || null
    } catch {
      return null
    }
  }

  getToken(): string | null {
    return this.accessToken
  }
}

export const authService = new AuthService()
