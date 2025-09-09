"use client"

import * as React from "react"

export interface Toast {
  id: string
  title?: React.ReactNode
  description?: React.ReactNode
  variant?: "default" | "destructive"
  duration?: number
  dismiss?: () => void
}

export interface ToastAction {
  label: string
  onClick: () => void
}

export interface ToastOptions {
  title?: React.ReactNode
  description?: React.ReactNode
  variant?: "default" | "destructive"
  duration?: number
  action?: ToastAction
}

const TOAST_LIMIT = 5
let toastCount = 0
const mountedToasts = new Map()

const generateId = () => {
  return `toast-${toastCount++}`
}

const getPlacement = (toasts: Toast[]) => {
  const top = toasts.filter(t => t.variant !== "destructive").length
  const bottom = toasts.filter(t => t.variant === "destructive").length
  return { top, bottom }
}

const addToasts = (toast: Toast) => {
  const {
    id,
    variant = "default",
    dismiss,
    duration,
  } = toast

  const toastToAdd = {
    ...toast,
    open: true,
    onOpenChange: (open: boolean) => {
      if (!open) {
        dismiss?.()
      }
    },
  }

  if (variant === "destructive") {
    mountedToasts.clear()
    toastCount = 0
  }

  if (!mountedToasts.has(id)) {
    mountedToasts.set(id, toastToAdd)
  }

  if (variant !== "destructive") {
    const toastLimit = TOAST_LIMIT
    if (mountedToasts.size >= toastLimit) {
      const earliestToast = Array.from(mountedToasts.entries())[0]
      const [, toastToRemove] = earliestToast
      toastToRemove.onOpenChange?.(false)
      mountedToasts.delete(earliestToast[0])
    }
  }

  return id
}

const removeToast = (id: string) => {
  mountedToasts.delete(id)
}

const updateToast = (id: string, options: Partial<ToastOptions>) => {
  const toast = mountedToasts.get(id)
  if (toast) {
    mountedToasts.set(id, { ...toast, ...options })
  }
}

const dismissToast = (id: string) => {
  const toast = mountedToasts.get(id)
  if (toast) {
    toast.onOpenChange?.(false)
  }
}

const toast = ({ duration = 5000, ...options }: ToastOptions) => {
  const id = generateId()
  const dismiss = () => dismissToast(id)

  addToasts({
    ...options,
    id,
    variant: "default",
    dismiss,
    duration,
  })

  if (duration > 0) {
    const timeout = setTimeout(() => {
      dismiss()
    }, duration)

    return () => {
      clearTimeout(timeout)
    }
  }
}

const useToast = () => {
  const [toasts, setToasts] = React.useState<Toast[]>([])

  React.useEffect(() => {
    mountedToasts.forEach((toast) => {
      const mountedToast = toasts.find(t => t.id === toast.id)
      if (!mountedToast) {
        setToasts(prev => [...prev, toast])
      }
    })

    const mountedToastsArr = Array.from(mountedToasts.values())
    setToasts(prev => prev.filter(t => mountedToastsArr.some(m => m.id === t.id)))

    return () => {
      mountedToasts.clear()
      setToasts([])
    }
  }, [])

  return {
    toasts,
    toast,
    dismiss: (id?: string) => {
      if (id) {
        dismissToast(id)
      } else {
        toasts.forEach(toast => toast.dismiss?.())
      }
    }
  }
}

export { useToast, toast }
