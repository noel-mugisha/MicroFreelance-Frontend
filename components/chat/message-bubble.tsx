"use client"

import { AvatarWithFallback } from "@/components/ui/avatar-with-fallback"
import type { Message } from "@/lib/api/messages"
import { cn } from "@/lib/utils"

interface MessageBubbleProps {
  message: Message
  isOwnMessage: boolean
}

export function MessageBubble({ message, isOwnMessage }: MessageBubbleProps) {
  const formatTime = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
  }

  return (
    <div className={cn("flex gap-3 mb-4", isOwnMessage && "flex-row-reverse")}>
      {/* Updated to use new avatar component with proper fallback */}
      <AvatarWithFallback alt={message.sender} fallbackText={message.sender} className="h-8 w-8" />

      <div className={cn("flex flex-col", isOwnMessage && "items-end")}>
        <div className="flex items-center gap-2 mb-1">
          <span className="text-sm font-medium">{message.sender}</span>
          <span className="text-xs text-muted-foreground">{formatTime(message.createdAt)}</span>
        </div>

        <div
          className={cn(
            "max-w-xs lg:max-w-md px-3 py-2 rounded-lg text-sm",
            isOwnMessage ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground",
          )}
        >
          {message.content}
        </div>
      </div>
    </div>
  )
}
