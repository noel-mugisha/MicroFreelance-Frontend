"use client"

import type React from "react"
import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { useAuth } from "@/hooks/use-auth"
import { Loader2, Mail, ArrowLeft } from "lucide-react"

interface OtpVerificationProps {
  email: string
  onSuccess?: () => void
  onBack?: () => void
}

export function OtpVerification({ email, onSuccess, onBack }: OtpVerificationProps) {
  const [otp, setOtp] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const inputRefs = useRef<(HTMLInputElement | null)[]>([])

  const { verifyOtp } = useAuth()

  // Focus first input on mount
  useEffect(() => {
    inputRefs.current[0]?.focus()
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")

    const result = await verifyOtp(email, otp)

    if (result.success) {
      onSuccess?.()
    } else {
      setError(result.error || "OTP verification failed")
    }

    setLoading(false)
  }

  const handleOtpChange = (index: number, value: string) => {
    const newValue = value.replace(/\D/g, "")
    if (newValue.length > 1) return

    const newOtp = otp.split("")
    newOtp[index] = newValue
    const updatedOtp = newOtp.join("").slice(0, 6)
    setOtp(updatedOtp)

    // Auto-focus next input
    if (newValue && index < 5) {
      inputRefs.current[index + 1]?.focus()
    }
  }

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus()
    }
  }

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault()
    const pastedData = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6)
    setOtp(pastedData)
    
    // Focus the next empty input or the last one
    const nextIndex = Math.min(pastedData.length, 5)
    inputRefs.current[nextIndex]?.focus()
  }

  const otpDigits = Array.from({ length: 6 }, (_, i) => otp[i] || "")

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <Card className="w-full max-w-md mx-auto shadow-xl border-0 bg-white/80 backdrop-blur-sm animate-in slide-in-from-bottom-4 duration-500">
        <CardHeader className="text-center pb-8">
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-purple-600 shadow-lg animate-in zoom-in duration-300 delay-200">
            <Mail className="h-8 w-8 text-white" />
          </div>
          <CardTitle className="text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent animate-in slide-in-from-top-2 duration-300 delay-300">
            Verify Your Email
          </CardTitle>
          <CardDescription className="text-base mt-3 animate-in slide-in-from-top-2 duration-300 delay-400">
            We've sent a 6-digit code to<br />
            <strong className="text-gray-900">{email}</strong>
          </CardDescription>
        </CardHeader>
        
        <CardContent className="pb-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <Alert variant="destructive" className="animate-in slide-in-from-top-2 duration-300 border-red-200 bg-red-50">
                <AlertDescription className="text-red-800">{error}</AlertDescription>
              </Alert>
            )}

            <div className="space-y-4 animate-in slide-in-from-top-2 duration-300 delay-500">
              <Label htmlFor="otp-0" className="text-sm font-semibold text-gray-700">
                Verification Code
              </Label>
              
              <div className="flex justify-center gap-3">
                {otpDigits.map((digit, index) => (
                  <Input
                    key={index}
                    id={`otp-${index}`}
                    ref={(el) => {
                      inputRefs.current[index] = el
                    }}
                    value={digit}
                    onChange={(e) => handleOtpChange(index, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(index, e)}
                    onPaste={handlePaste}
                    className="w-12 h-14 text-center text-xl font-bold border-2 transition-all duration-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 hover:border-gray-400"
                    maxLength={1}
                    inputMode="numeric"
                    pattern="[0-9]"
                    autoComplete="one-time-code"
                  />
                ))}
              </div>
            </div>

            <Button 
              type="submit" 
              className="w-full h-12 text-lg font-semibold bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 shadow-lg hover:shadow-xl transition-all duration-200 animate-in slide-in-from-bottom-2 duration-300 delay-600 disabled:opacity-50 disabled:cursor-not-allowed" 
              disabled={loading || otp.length !== 6}
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Verifying...
                </>
              ) : (
                "Verify Email"
              )}
            </Button>
          </form>

          <div className="mt-6 text-center animate-in slide-in-from-bottom-2 duration-300 delay-700">
            <Button 
              variant="link" 
              className="p-0 h-auto text-sm text-gray-600 hover:text-gray-900 transition-colors duration-200 font-medium group" 
              onClick={onBack}
            >
              <ArrowLeft className="mr-1 h-4 w-4 transition-transform duration-200 group-hover:-translate-x-0.5" />
              Back to registration
            </Button>
          </div>

          <div className="mt-6 text-center">
            <p className="text-xs text-gray-500 animate-in fade-in duration-300 delay-800">
              Didn't receive the code? Check your spam folder or try again in 60 seconds
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}