"use client"

import { useRouter } from "next/navigation"
import { useSystemData } from "@/lib/demo-sync"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { FolderKanban, CheckCircle2, Plus, ArrowRight } from "lucide-react"
import { cn } from "@/lib/utils"
import type { Project } from "@/lib/projects/types"

// ============================================================================
// Status Colors
// ============================================================================

const statusColors: Record<string, { bg: string; text: string; badge: string }> = {
  active: { bg: "bg-emerald-500", text: "text-emerald-700", badge: "bg-emerald-100 text-emerald-700" },
  on_hold: { bg: "bg-amber-500", text: "text-amber-700", badge: "bg-amber-100 text-amber-700" },
  completed: { bg: "bg-blue-500", text: "text-blue-700", badge: "bg-blue-100 text-blue-700" },
  cancelled: { bg: "bg-red-500", text: "text-red-700", badge: "bg-red-100 text-red-700" },
}

// ============================================================================
// Main Component
// ============================================================================

export default function ProjectsPage() {
  const router = useRouter()
  const { data, loading } = useSystemData("projects")

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-600 rounded-full animate-spin mx-auto mb-3" />
          <p className="text-sm text-slate-500">Loading projects...</p>
        </div>
      </div>
    )
  }

  const projects = (data?.entities || []) as unknown as Project[]

  const handleProjectClick = (project: Project) => {
    const slug = project.name
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .substring(0, 80)
    router.push(`/projects/${slug}`)
  }

  return (
    <div className="flex-1 p-6 overflow-auto">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Projects</h1>
            <p className="text-slate-500">
              {projects.length} {projects.length === 1 ? "project" : "projects"}
            </p>
          </div>
          <Button className="gap-2">
            <Plus className="h-4 w-4" />
            New Project
          </Button>
        </div>

        {/* Projects Grid */}
        {projects.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto mb-4">
              <FolderKanban className="w-8 h-8 text-slate-400" />
            </div>
            <h2 className="text-lg font-semibold text-slate-800 mb-2">No projects yet</h2>
            <p className="text-sm text-slate-500 mb-4">Create your first project to get started.</p>
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              Create Project
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {projects.map((project) => {
              const colors = statusColors[project.status] || statusColors.active
              const progress = project.data?.progress || 0
              const taskCount = project.data?.taskCount || 0

              return (
                <Card 
                  key={project.id} 
                  className="hover:shadow-md transition-all cursor-pointer group"
                  onClick={() => handleProjectClick(project)}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className={cn("w-10 h-10 rounded-lg flex items-center justify-center text-white", colors.bg)}>
                          <FolderKanban className="w-5 h-5" />
                        </div>
                        <div>
                          <CardTitle className="text-base group-hover:text-blue-600 transition-colors">
                            {project.name}
                          </CardTitle>
                          <Badge variant="secondary" className={cn("mt-1 capitalize", colors.badge)}>
                            {project.status.replace("_", " ")}
                          </Badge>
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                    {project.data?.description && (
                      <CardDescription className="text-sm mt-2 line-clamp-2">
                        {project.data.description}
                      </CardDescription>
                    )}
                  </CardHeader>
                  <CardContent className="pt-0">
                    <div className="space-y-3">
                      {/* Progress Bar */}
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-slate-500">Progress</span>
                          <span className="font-medium">{progress}%</span>
                        </div>
                        <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div 
                            className={cn("h-full rounded-full transition-all", colors.bg)}
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                      </div>
                      
                      {/* Task Count */}
                      <div className="flex items-center gap-4 text-sm text-slate-500">
                        <span className="flex items-center gap-1">
                          <CheckCircle2 className="w-4 h-4" />
                          {taskCount} {taskCount === 1 ? "task" : "tasks"}
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        )}

        {/* Info Card */}
        <div className="mt-8 p-6 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-100 rounded-xl">
          <h3 className="font-semibold text-blue-900 mb-2">Kanban Board View</h3>
          <p className="text-sm text-blue-700">
            Click on any project to see its Kanban board with tasks organized by status. 
            Drag and drop tasks between columns to update their status.
          </p>
        </div>
      </div>
    </div>
  )
}
