"use client"

import { useState } from "react"
import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { SuperLogo } from "@/components/dashboard/super-logo"
import { ArrowLeft, Check, Sparkles } from "lucide-react"

export default function SignupPage() {
  const [email, setEmail] = useState("")
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    // In the demo, just show success
    setSubmitted(true)
  }

  const features = [
    "Unlimited notes and projects",
    "CRM with custom fields",
    "Sales pipeline management",
    "Team chat and collaboration",
    "AI assistant included",
    "14-day free trial, no credit card",
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-pink-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Back to Demo */}
        <Link 
          href="/notes"
          className="inline-flex items-center gap-2 text-slate-600 hover:text-slate-900 mb-8 text-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Demo
        </Link>

        <Card className="shadow-xl">
          <CardHeader className="text-center pb-2">
            <div className="flex justify-center mb-4">
              <SuperLogo />
            </div>
            {!submitted ? (
              <>
                <CardTitle className="text-2xl">Start Your Free Trial</CardTitle>
                <CardDescription className="text-base">
                  Get your own workspace with all features unlocked
                </CardDescription>
              </>
            ) : (
              <>
                <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-4">
                  <Check className="w-8 h-8 text-emerald-600" />
                </div>
                <CardTitle className="text-2xl">Check Your Email!</CardTitle>
                <CardDescription className="text-base">
                  We&apos;ve sent a magic link to {email}
                </CardDescription>
              </>
            )}
          </CardHeader>
          
          <CardContent className="space-y-6">
            {!submitted ? (
              <>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-1.5">
                      Work Email
                    </label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="you@company.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      className="h-11"
                    />
                  </div>
                  <Button type="submit" className="w-full h-11" size="lg">
                    Start Free Trial
                  </Button>
                </form>

                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t border-slate-200" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-white px-2 text-slate-400">What you get</span>
                  </div>
                </div>

                <ul className="space-y-2">
                  {features.map((feature, index) => (
                    <li key={index} className="flex items-center gap-2 text-sm text-slate-600">
                      <Sparkles className="w-4 h-4 text-purple-500 flex-shrink-0" />
                      {feature}
                    </li>
                  ))}
                </ul>

                <p className="text-xs text-center text-slate-500">
                  By signing up, you agree to our{" "}
                  <a href="#" className="text-purple-600 hover:underline">Terms of Service</a>
                  {" "}and{" "}
                  <a href="#" className="text-purple-600 hover:underline">Privacy Policy</a>
                </p>
              </>
            ) : (
              <div className="text-center space-y-4">
                <p className="text-slate-600">
                  Click the link in your email to create your account and set up your workspace.
                </p>
                <Button 
                  variant="outline" 
                  onClick={() => setSubmitted(false)}
                  className="w-full"
                >
                  Use a different email
                </Button>
                <Link href="/notes">
                  <Button variant="ghost" className="w-full">
                    Continue exploring demo
                  </Button>
                </Link>
              </div>
            )}
          </CardContent>
        </Card>

        <p className="text-center text-sm text-slate-500 mt-6">
          Already have an account?{" "}
          <a href="#" className="text-purple-600 hover:underline font-medium">
            Sign in
          </a>
        </p>
      </div>
    </div>
  )
}
