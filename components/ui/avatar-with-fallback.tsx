"use client"

import { useState } from "react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { User } from "lucide-react"

interface AvatarWithFallbackProps {
  src?: string
  alt: string
  fallbackText?: string
  className?: string
}

export function AvatarWithFallback({ src, alt, fallbackText, className }: AvatarWithFallbackProps) {
  const [imageError, setImageError] = useState(false)

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2)
  }

  return (
    <Avatar className={className}>
      {src && !imageError ? (
        <AvatarImage src={src || "/placeholder.svg"} alt={alt} onError={() => setImageError(true)} />
      ) : null}
      <AvatarFallback>{fallbackText ? getInitials(fallbackText) : <User className="h-4 w-4" />}</AvatarFallback>
    </Avatar>
  )
}
