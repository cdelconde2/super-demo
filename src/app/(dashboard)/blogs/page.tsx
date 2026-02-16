"use client"

import { useSystemData } from "@/lib/demo-sync"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Calendar, User, ArrowRight } from "lucide-react"
import Link from "next/link"

export default function BlogsPage() {
  const { data, loading } = useSystemData("blogs")

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-600 rounded-full animate-spin mx-auto mb-3" />
          <p className="text-sm text-slate-500">Loading blog posts...</p>
        </div>
      </div>
    )
  }

  const posts = data?.entities || []

  // Demo blog posts
  const demoPosts = [
    {
      title: "Why We Built Super: The All-in-One Business Platform",
      excerpt: "Discover the philosophy behind Super and why we believe businesses need a unified platform instead of dozens of disconnected tools.",
      author: "Super Team",
      date: "Feb 10, 2026",
      readTime: "5 min read",
      category: "Company",
      featured: true,
    },
    {
      title: "The Local-First Approach: How Super Works Offline",
      excerpt: "Learn about our innovative local-first architecture that keeps you productive even without an internet connection.",
      author: "Engineering Team",
      date: "Feb 5, 2026",
      readTime: "8 min read",
      category: "Technology",
    },
    {
      title: "From Chaos to Clarity: Organizing Your Business Data",
      excerpt: "Best practices for structuring your CRM, projects, and notes in Super for maximum productivity.",
      author: "Product Team",
      date: "Jan 28, 2026",
      readTime: "6 min read",
      category: "Guides",
    },
    {
      title: "Introducing AI Agents: Your New Digital Workforce",
      excerpt: "How Super's AI agents can automate repetitive tasks and help you focus on what matters most.",
      author: "AI Team",
      date: "Jan 20, 2026",
      readTime: "7 min read",
      category: "Features",
    },
  ]

  // Use demo posts for the demo experience
  const displayPosts = posts.length > 0 ? posts : demoPosts
  const isUsingRealPosts = posts.length > 0

  return (
    <div className="flex-1 p-6 overflow-y-auto">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">Blog</h1>
          <p className="text-slate-500 mt-1">Insights, updates, and guides from the Super team</p>
        </div>

        {/* Featured Post */}
        {displayPosts[0] && (
          <Card className="mb-8 overflow-hidden hover:shadow-lg transition-shadow cursor-pointer">
            <div className="md:flex">
              <div className="md:w-2/5 bg-gradient-to-br from-purple-500 to-pink-500 p-8 flex items-center justify-center">
                <div className="text-white text-center">
                  <Badge className="bg-white/20 text-white mb-4">Featured</Badge>
                  <h2 className="text-2xl font-bold">
                    {isUsingRealPosts ? (displayPosts[0] as any).name : (displayPosts[0] as any).title}
                  </h2>
                </div>
              </div>
              <div className="md:w-3/5 p-6">
                <Badge variant="secondary" className="mb-3">
                  {isUsingRealPosts ? 'Article' : (displayPosts[0] as any).category}
                </Badge>
                <h3 className="text-xl font-semibold text-slate-900 mb-2">
                  {isUsingRealPosts ? (displayPosts[0] as any).name : (displayPosts[0] as any).title}
                </h3>
                <p className="text-slate-600 mb-4">
                  {isUsingRealPosts 
                    ? String((displayPosts[0] as any).data?.excerpt || (displayPosts[0] as any).data?.description || '')
                    : (displayPosts[0] as any).excerpt
                  }
                </p>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4 text-sm text-slate-500">
                    <span className="flex items-center gap-1">
                      <User className="w-4 h-4" />
                      {isUsingRealPosts ? 'Super Team' : (displayPosts[0] as any).author}
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      {isUsingRealPosts 
                        ? new Date((displayPosts[0] as any).created_at).toLocaleDateString()
                        : (displayPosts[0] as any).date
                      }
                    </span>
                  </div>
                  <span className="text-purple-600 font-medium flex items-center gap-1 text-sm">
                    Read more <ArrowRight className="w-4 h-4" />
                  </span>
                </div>
              </div>
            </div>
          </Card>
        )}

        {/* Other Posts */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {displayPosts.slice(1).map((post, index) => (
            <Card key={index} className="hover:shadow-md transition-shadow cursor-pointer">
              <CardHeader>
                <Badge variant="secondary" className="w-fit mb-2">
                  {isUsingRealPosts ? 'Article' : (post as any).category}
                </Badge>
                <CardTitle className="text-lg">
                  {isUsingRealPosts ? (post as any).name : (post as any).title}
                </CardTitle>
                <CardDescription>
                  {isUsingRealPosts 
                    ? String((post as any).data?.excerpt || (post as any).data?.description || '')
                    : (post as any).excerpt
                  }
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-4 text-sm text-slate-500">
                  <span className="flex items-center gap-1">
                    <User className="w-4 h-4" />
                    {isUsingRealPosts ? 'Super Team' : (post as any).author}
                  </span>
                  <span>
                    {isUsingRealPosts ? '5 min read' : (post as any).readTime}
                  </span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="mt-8 p-6 bg-gradient-to-r from-violet-50 to-purple-50 border border-violet-100 rounded-xl text-center">
          <h3 className="font-semibold text-violet-900 mb-2">Write Your Own Blog Posts</h3>
          <p className="text-sm text-violet-700 mb-4">
            Super includes a full blog CMS with SEO tools, scheduling, and multi-author support.
          </p>
          <Link 
            href="/signup" 
            className="inline-flex items-center gap-2 px-4 py-2 bg-violet-600 text-white rounded-lg hover:bg-violet-700 transition-colors text-sm font-medium"
          >
            Start Writing <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  )
}
