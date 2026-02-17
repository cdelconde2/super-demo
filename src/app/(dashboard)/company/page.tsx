"use client"

import { useDemo } from "@/lib/demo-context"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { 
  Building2, 
  Users, 
  FolderKanban, 
  StickyNote, 
  MessageSquare, 
  GitBranch,
  Rss,
  TrendingUp,
  ArrowUpRight,
} from "lucide-react"
import Link from "next/link"

export default function CompanyPage() {
  const { organization } = useDemo()

  const stats = [
    { label: "Notes", value: "6", icon: StickyNote, href: "/notes", color: "bg-amber-500" },
    { label: "Projects", value: "2", icon: FolderKanban, href: "/projects", color: "bg-blue-500" },
    { label: "Contacts", value: "17", icon: Users, href: "/crm", color: "bg-emerald-500" },
    { label: "Deals", value: "6", icon: GitBranch, href: "/pipeline", color: "bg-violet-500" },
    { label: "Blog Posts", value: "4", icon: Rss, href: "/blogs", color: "bg-pink-500" },
    { label: "Conversations", value: "4", icon: MessageSquare, href: "/chat", color: "bg-teal-500" },
  ]

  return (
    <div className="flex-1 p-6 overflow-y-auto">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white">
              <Building2 className="w-8 h-8" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">{organization.name}</h1>
              <p className="text-slate-500">Welcome to your demo workspace</p>
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
          {stats.map((stat) => (
            <Link key={stat.label} href={stat.href}>
              <Card className="hover:shadow-md transition-shadow cursor-pointer">
                <CardContent className="p-4 text-center">
                  <div className={`w-10 h-10 rounded-lg ${stat.color} flex items-center justify-center text-white mx-auto mb-2`}>
                    <stat.icon className="w-5 h-5" />
                  </div>
                  <p className="text-2xl font-bold text-slate-900">{stat.value}</p>
                  <p className="text-sm text-slate-500">{stat.label}</p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        {/* Getting Started */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-emerald-500" />
              Getting Started with Super
            </CardTitle>
            <CardDescription>
              Explore the demo to see what Super can do for your business
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <QuickAction 
                title="Explore Notes"
                description="See how the knowledge base works"
                href="/notes"
              />
              <QuickAction 
                title="View Projects"
                description="Check out the Kanban project boards"
                href="/projects"
              />
              <QuickAction 
                title="Browse CRM"
                description="See the contact management system"
                href="/crm"
              />
              <QuickAction 
                title="Check Pipeline"
                description="View the sales pipeline Kanban"
                href="/pipeline"
              />
            </div>
          </CardContent>
        </Card>

        {/* Demo Info */}
        <Card className="bg-gradient-to-r from-purple-50 to-pink-50 border-purple-100">
          <CardContent className="p-6">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-purple-100 flex items-center justify-center flex-shrink-0">
                <Building2 className="w-6 h-6 text-purple-600" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-purple-900 mb-1">This is a Demo Workspace</h3>
                <p className="text-sm text-purple-700 mb-3">
                  All your changes are saved locally in your browser. Nothing is synced to a server.
                  You can reset the demo anytime to start fresh.
                </p>
                <div className="flex items-center gap-3">
                  <Link 
                    href="/signup" 
                    className="inline-flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors text-sm font-medium"
                  >
                    Start Your Real Workspace
                    <ArrowUpRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

function QuickAction({ 
  title, 
  description, 
  href 
}: { 
  title: string
  description: string
  href: string 
}) {
  return (
    <Link 
      href={href}
      className="flex items-center justify-between p-4 rounded-lg border border-slate-200 hover:border-slate-300 hover:bg-slate-50 transition-colors"
    >
      <div>
        <h4 className="font-medium text-slate-900">{title}</h4>
        <p className="text-sm text-slate-500">{description}</p>
      </div>
      <ArrowUpRight className="w-5 h-5 text-slate-400" />
    </Link>
  )
}
