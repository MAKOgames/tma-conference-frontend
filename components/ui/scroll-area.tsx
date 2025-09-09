"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

const ScrollArea = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, children, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "relative overflow-hidden",
      "[&>scroll-area]:w-full [&>scroll-area]:flex [&>scroll-area]:flex-col h-[200px] w-[200px] flex",
      "[&>scroll-area>scrollbar]:!w-0 [&>scroll-area>scrollbar]:!h-0 [&>scroll-area>scrollbar]:!bg-transparent",
      className
    )}
    {...props}
  >
    {children}
  </div>
))

ScrollArea.displayName = "ScrollArea"

const ScrollBar = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, orientation = "vertical", ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "flex select-none touch-none p-0.5 bg-transparent transition-colors",
      orientation === "vertical" &&
        "w-2 border-transparent border-b-transparent [&>thumb]:h-[80%] [&>thumb]:w-2 [&>thumb]:rounded-[7px] [&>thumb]:border-2 [&>thumb]:border-primary/50 [&>thumb]:bg-primary/10 [&>thumb]:hover:border-primary/80 [&>thumb]:hover:bg-primary/20",
      orientation === "horizontal" &&
        "[&>thumb]:h-2 [&>thumb]:w-full [&>thumb]:rounded-[7px] [&>thumb]:border-2 [&>thumb]:border-primary/50 [&>thumb]:bg-primary/10 [&>thumb]:hover:border-primary/80 [&>thumb]:hover:bg-primary/20",
      className
    )}
    {...props}
  />
))

ScrollBar.displayName = "ScrollBar"

export { ScrollArea, ScrollBar }
