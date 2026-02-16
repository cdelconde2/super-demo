"use client"

import { createContext, useContext, useState, useCallback, ReactNode } from "react"
import { X, CheckCircle2, AlertTriangle, AlertCircle, ExternalLink } from "lucide-react"
import Link from "next/link"

export type ToastVariant = "success" | "warning" | "error" | "info"

export interface ToastAction {
  label: string
  href?: string
  onClick?: () => void
}

export interface Toast {
  id: string
  message: string
  variant: ToastVariant
  duration?: number
  action?: ToastAction
}

interface ToastContextValue {
  toasts: Toast[]
  addToast: (toast: Omit<Toast, "id">) => string
  removeToast: (id: string) => void
  clearToasts: () => void
}

const ToastContext = createContext<ToastContextValue | null>(null)

export function useToast() {
  const context = useContext(ToastContext)
  if (!context) {
    throw new Error("useToast must be used within a ToastProvider")
  }
  
  const { addToast, removeToast, clearToasts } = context
  
  const success = useCallback((message: string, action?: ToastAction, duration?: number) => {
    return addToast({ message, variant: "success", action, duration })
  }, [addToast])
  
  const warning = useCallback((message: string, action?: ToastAction, duration?: number) => {
    return addToast({ message, variant: "warning", action, duration })
  }, [addToast])
  
  const error = useCallback((message: string, action?: ToastAction, duration?: number) => {
    return addToast({ message, variant: "error", action, duration })
  }, [addToast])
  
  const info = useCallback((message: string, action?: ToastAction, duration?: number) => {
    return addToast({ message, variant: "info", action, duration })
  }, [addToast])
  
  return {
    success,
    warning,
    error,
    info,
    addToast,
    removeToast,
    clearToasts,
  }
}

const variantStyles: Record<ToastVariant, {
  bg: string
  border: string
  text: string
  icon: typeof CheckCircle2
  iconColor: string
}> = {
  success: {
    bg: "bg-emerald-50",
    border: "border-emerald-200",
    text: "text-emerald-800",
    icon: CheckCircle2,
    iconColor: "text-emerald-500",
  },
  warning: {
    bg: "bg-amber-50",
    border: "border-amber-200",
    text: "text-amber-800",
    icon: AlertTriangle,
    iconColor: "text-amber-500",
  },
  error: {
    bg: "bg-red-50",
    border: "border-red-200",
    text: "text-red-800",
    icon: AlertCircle,
    iconColor: "text-red-500",
  },
  info: {
    bg: "bg-blue-50",
    border: "border-blue-200",
    text: "text-blue-800",
    icon: AlertCircle,
    iconColor: "text-blue-500",
  },
}

interface ToastItemProps {
  toast: Toast
  onDismiss: () => void
}

function ToastItem({ toast, onDismiss }: ToastItemProps) {
  const style = variantStyles[toast.variant]
  const Icon = style.icon
  
  return (
    <div 
      className={`
        flex items-center gap-2 px-3 py-1.5 rounded-full border shadow-md
        ${style.bg} ${style.border} ${style.text}
        animate-in slide-in-from-top-2 fade-in-0 duration-300
      `}
    >
      <Icon className={`h-3.5 w-3.5 flex-shrink-0 ${style.iconColor}`} />
      <span className="text-xs font-medium">{toast.message}</span>
      
      {toast.action && (
        <>
          <div className="w-px h-3 bg-current opacity-20" />
          {toast.action.href ? (
            <Link
              href={toast.action.href}
              className="text-xs font-semibold hover:underline flex items-center gap-1"
              onClick={onDismiss}
            >
              {toast.action.label}
              <ExternalLink className="h-2.5 w-2.5" />
            </Link>
          ) : (
            <button
              onClick={() => {
                toast.action?.onClick?.()
                onDismiss()
              }}
              className="text-xs font-semibold hover:underline"
            >
              {toast.action.label}
            </button>
          )}
        </>
      )}
      
      <button
        onClick={onDismiss}
        className="ml-0.5 p-0.5 rounded-full hover:bg-black/10 transition-colors"
      >
        <X className="h-3 w-3" />
      </button>
    </div>
  )
}

function ToastContainer({ toasts, onDismiss }: { toasts: Toast[], onDismiss: (id: string) => void }) {
  if (toasts.length === 0) return null
  
  return (
    <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[100] flex flex-col items-center gap-2">
      {toasts.map((toast) => (
        <ToastItem
          key={toast.id}
          toast={toast}
          onDismiss={() => onDismiss(toast.id)}
        />
      ))}
    </div>
  )
}

interface ToastProviderProps {
  children: ReactNode
}

export function ToastProvider({ children }: ToastProviderProps) {
  const [toasts, setToasts] = useState<Toast[]>([])
  
  const addToast = useCallback((toast: Omit<Toast, "id">) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
    const duration = toast.duration ?? 10000
    
    setToasts((prev) => [...prev, { ...toast, id }])
    
    if (duration > 0) {
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id))
      }, duration)
    }
    
    return id
  }, [])
  
  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])
  
  const clearToasts = useCallback(() => {
    setToasts([])
  }, [])
  
  return (
    <ToastContext.Provider value={{ toasts, addToast, removeToast, clearToasts }}>
      {children}
      <ToastContainer toasts={toasts} onDismiss={removeToast} />
    </ToastContext.Provider>
  )
}
