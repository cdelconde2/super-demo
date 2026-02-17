"use client"

import { useDemo } from "@/lib/demo-context"
import { useDemoSync } from "@/lib/demo-sync"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { 
  Settings, 
  RefreshCw, 
  Database, 
  User, 
  Building2,
  Palette,
  Bell,
  Shield,
  ArrowUpRight,
} from "lucide-react"
import Link from "next/link"

export default function SettingsPage() {
  const { user, organization, resetDemo, preferences, setPreference } = useDemo()
  const { resetToDefaults, isLoading } = useDemoSync()

  const handleResetDemo = async () => {
    if (confirm("Reset the demo to its initial state? All your local changes will be lost.")) {
      console.log('[Settings] Starting full reset...')
      
      // Delete ALL IndexedDB databases to ensure clean slate
      if (typeof indexedDB !== 'undefined') {
        const databases = await indexedDB.databases()
        console.log('[Settings] Found databases:', databases)
        for (const db of databases) {
          if (db.name) {
            console.log('[Settings] Deleting database:', db.name)
            indexedDB.deleteDatabase(db.name)
          }
        }
      }
      
      // Clear localStorage and sessionStorage too
      localStorage.clear()
      sessionStorage.clear()
      
      console.log('[Settings] All storage cleared, reloading...')
      
      // Force hard reload bypassing cache
      window.location.href = window.location.origin + '/crm?reset=' + Date.now()
    }
  }

  return (
    <div className="flex-1 p-6 overflow-y-auto">
      <div className="max-w-3xl mx-auto">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-slate-900">Settings</h1>
          <p className="text-slate-500">Manage your demo workspace settings</p>
        </div>

        {/* Demo Info */}
        <Card className="mb-6 bg-gradient-to-r from-amber-50 to-orange-50 border-amber-100">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <Badge className="bg-amber-100 text-amber-800">Demo Mode</Badge>
              <span className="text-sm text-amber-700">
                Settings changes are saved locally only
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Profile Section */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="w-5 h-5" />
              Profile
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white text-xl font-semibold">
                {user.full_name.split(' ').map(n => n[0]).join('').slice(0, 2)}
              </div>
              <div>
                <h3 className="font-semibold text-slate-900">{user.full_name}</h3>
                <p className="text-sm text-slate-500">{user.email}</p>
                <Badge variant="secondary" className="mt-1">Admin (Demo)</Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Organization Section */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building2 className="w-5 h-5" />
              Organization
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-lg bg-slate-100 flex items-center justify-center">
                <Building2 className="w-6 h-6 text-slate-600" />
              </div>
              <div>
                <h3 className="font-semibold text-slate-900">{organization.name}</h3>
                <p className="text-sm text-slate-500">Demo workspace</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Appearance Section */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Palette className="w-5 h-5" />
              Appearance
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium text-slate-900">Theme</h4>
                  <p className="text-sm text-slate-500">Choose your preferred theme</p>
                </div>
                <div className="flex gap-2">
                  {(['light', 'dark', 'system'] as const).map((theme) => (
                    <button
                      key={theme}
                      onClick={() => setPreference('theme', theme)}
                      className={`px-3 py-1.5 rounded-md text-sm font-medium capitalize transition-colors ${
                        preferences.theme === theme
                          ? 'bg-slate-900 text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {theme}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Disabled Settings (for demo) */}
        <Card className="mb-6 opacity-60">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="w-5 h-5" />
              Notifications
              <Badge variant="secondary" className="ml-2">Disabled in Demo</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-slate-500">
              Email and push notifications are available in the full version.
            </p>
          </CardContent>
        </Card>

        <Card className="mb-6 opacity-60">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="w-5 h-5" />
              Security
              <Badge variant="secondary" className="ml-2">Disabled in Demo</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-slate-500">
              Two-factor authentication and security settings are available in the full version.
            </p>
          </CardContent>
        </Card>

        {/* Demo Controls */}
        <Card className="mb-6 border-red-200 bg-red-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-800">
              <Database className="w-5 h-5" />
              Demo Data
            </CardTitle>
            <CardDescription className="text-red-600">
              Reset the demo to start fresh with default data
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button 
              variant="destructive" 
              onClick={handleResetDemo}
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                  Resetting...
                </>
              ) : (
                <>
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Reset Demo Data
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* CTA */}
        <Card className="bg-gradient-to-r from-purple-50 to-pink-50 border-purple-100">
          <CardContent className="p-6 text-center">
            <h3 className="font-semibold text-purple-900 mb-2">Ready for the Real Thing?</h3>
            <p className="text-sm text-purple-700 mb-4">
              Sign up for Super to get your own workspace with full features, 
              team collaboration, and cloud sync.
            </p>
            <Link 
              href="/signup" 
              className="inline-flex items-center gap-2 px-6 py-2.5 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-medium"
            >
              Start Free Trial
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
