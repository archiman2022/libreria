import * as React from "react"
import { cn } from "@/lib/utils"

interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'pulse' | 'shimmer'
}

function Skeleton({
  className,
  variant = 'pulse',
  ...props
}: SkeletonProps) {
  if (variant === 'shimmer') {
     return (
      <div
        className={cn(
          "rounded-md bg-gradient-to-r from-slate-800 via-slate-700 to-slate-800 bg-[length:200%_100%] animate-shimmer",
          className
        )}
        {...props}
      />
    )
  }
  
  return (
    <div
      className={cn("animate-pulse rounded-md bg-slate-800", className)}
      {...props}
    />
  )
}

export { Skeleton }
