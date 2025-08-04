"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { createSupabaseClient } from "@/lib/supabase"
import { toast } from "react-toastify"

export default function AuthCallback() {
  const router = useRouter()

  useEffect(() => {
    const handleAuthCallback = async () => {
      const supabase = createSupabaseClient()
      
      try {
        const { data, error } = await supabase.auth.getSession()
        
        if (error) {
          toast.error("Authentication failed")
          router.push("/auth/login")
          return
        }

        if (data.session) {
          toast.success("Successfully authenticated!")
          router.push("/dashboard")
        } else {
          router.push("/auth/login")
        }
      } catch (error) {
        toast.error("An error occurred during authentication")
        router.push("/auth/login")
      }
    }

    handleAuthCallback()
  }, [router])

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
        <p className="text-gray-600 dark:text-gray-300">Authenticating...</p>
      </div>
    </div>
  )
}