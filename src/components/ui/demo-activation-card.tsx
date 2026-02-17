"use client"

import Link from "next/link"
import { Sparkles, ArrowRight, Check, Zap } from "lucide-react"
import { Button } from "./button"

interface DemoActivationCardProps {
  systemName: string
  description?: string
  features?: string[]
  section?: string
  className?: string
}

// Section-based color scheme matching super-web
// Team: blue, Marketing: rose, Digital Presence: violet, Sales: emerald
// Customer Experience: amber, AI: purple, Ecommerce: sky, Finance: teal, HR: pink, Tools: indigo
const sectionColors: Record<string, { gradient: string; accentBg: string; accentText: string }> = {
  "Team": { 
    gradient: "from-blue-500 to-blue-600", 
    accentBg: "bg-blue-50",
    accentText: "text-blue-600"
  },
  "Marketing": { 
    gradient: "from-rose-500 to-rose-600", 
    accentBg: "bg-rose-50",
    accentText: "text-rose-600"
  },
  "Digital Presence": { 
    gradient: "from-violet-500 to-violet-600", 
    accentBg: "bg-violet-50",
    accentText: "text-violet-600"
  },
  "Sales": { 
    gradient: "from-emerald-500 to-emerald-600", 
    accentBg: "bg-emerald-50",
    accentText: "text-emerald-600"
  },
  "Customer Experience": { 
    gradient: "from-amber-500 to-amber-600", 
    accentBg: "bg-amber-50",
    accentText: "text-amber-600"
  },
  "AI": { 
    gradient: "from-purple-500 to-purple-600", 
    accentBg: "bg-purple-50",
    accentText: "text-purple-600"
  },
  "Ecommerce": { 
    gradient: "from-sky-500 to-sky-600", 
    accentBg: "bg-sky-50",
    accentText: "text-sky-600"
  },
  "Finance": { 
    gradient: "from-teal-500 to-teal-600", 
    accentBg: "bg-teal-50",
    accentText: "text-teal-600"
  },
  "HR": { 
    gradient: "from-pink-500 to-pink-600", 
    accentBg: "bg-pink-50",
    accentText: "text-pink-600"
  },
  "Tools": { 
    gradient: "from-indigo-500 to-indigo-600", 
    accentBg: "bg-indigo-50",
    accentText: "text-indigo-600"
  },
  "default": { 
    gradient: "from-slate-500 to-slate-600", 
    accentBg: "bg-slate-100",
    accentText: "text-slate-600"
  },
}

function getSectionColors(section?: string) {
  if (section && sectionColors[section]) {
    return sectionColors[section]
  }
  return sectionColors.default
}

export function DemoActivationCard({
  systemName,
  description,
  features,
  section,
  className,
}: DemoActivationCardProps) {
  const colors = getSectionColors(section)

  return (
    <div className={`flex-1 overflow-y-auto p-8 bg-gradient-to-br from-slate-50 via-white to-slate-50 ${className}`}>
      <div className="max-w-xl w-full mx-auto min-h-full flex flex-col justify-center">
        {/* Main Card */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xl shadow-slate-200/50 overflow-hidden">
          {/* Header with gradient */}
          <div className={`bg-gradient-to-br ${colors.gradient} px-8 py-10 text-white relative overflow-hidden`}>
            {/* Background decoration */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/2" />
            
            <div className="relative">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-white/20 backdrop-blur-sm rounded-full text-sm font-medium mb-4">
                <Sparkles className="w-4 h-4" />
                Full Version Feature
              </div>
              <h1 className="text-3xl font-bold mb-2">{systemName}</h1>
              <p className="text-white/90 text-lg leading-relaxed">
                {description || `Unlock the full power of ${systemName} with Super.`}
              </p>
            </div>
          </div>

          {/* Content */}
          <div className="px-8 py-8">
            {/* Features */}
            {features && features.length > 0 && (
              <div className="mb-8">
                <p className="text-sm font-semibold text-slate-900 mb-4 flex items-center gap-2">
                  <Zap className="w-4 h-4 text-amber-500" />
                  What you&apos;ll unlock
                </p>
                <div className="grid gap-3">
                  {features.map((feature, index) => (
                    <div
                      key={index}
                      className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100"
                    >
                      <div className={`w-6 h-6 rounded-lg ${colors.accentBg} flex items-center justify-center flex-shrink-0 mt-0.5`}>
                        <Check className={`w-3.5 h-3.5 ${colors.accentText}`} />
                      </div>
                      <span className="text-sm text-slate-700 leading-relaxed">{feature}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* CTA Section */}
            <div className="space-y-4">
              <Button asChild className={`w-full h-12 text-base font-semibold bg-gradient-to-r ${colors.gradient} hover:opacity-90 transition-opacity shadow-lg`} size="lg">
                <Link href="https://super-ware.com/signup" target="_blank">
                  Sign up now
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Link>
              </Button>
              
              <div className="flex items-center justify-center gap-6 text-sm text-slate-500">
                <span className="flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-emerald-500" />
                  14-day free trial
                </span>
                <span className="flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-emerald-500" />
                  No credit card
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom info */}
        <p className="text-center text-sm text-slate-400 mt-6">
          You&apos;re exploring the Super demo. Sign up to access all features.
        </p>
      </div>
    </div>
  )
}

// Simpler inline version for smaller contexts
interface DemoUpgradePromptProps {
  message?: string
  className?: string
}

export function DemoUpgradePrompt({
  message = "Sign up to unlock this feature",
  className,
}: DemoUpgradePromptProps) {
  return (
    <div className={`flex items-center justify-center gap-4 p-4 bg-gradient-to-r from-purple-50 to-pink-50 border border-purple-100 rounded-lg ${className}`}>
      <div className="flex items-center gap-2">
        <Sparkles className="w-5 h-5 text-purple-500" />
        <span className="text-sm font-medium text-purple-900">{message}</span>
      </div>
      <Button asChild size="sm">
        <Link href="https://super-ware.com/signup" target="_blank">
          Sign Up Free
        </Link>
      </Button>
    </div>
  )
}
