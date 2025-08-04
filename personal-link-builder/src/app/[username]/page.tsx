"use client"

import { useState, useEffect } from "react"
import { useParams } from "next/navigation"
import { createSupabaseClient } from "@/lib/supabase"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import QRCode from "qrcode.react"
import { 
  User, 
  Mail, 
  Phone, 
  MessageSquare, 
  Instagram, 
  Linkedin, 
  Twitter,
  ExternalLink,
  Download,
  Share2
} from "lucide-react"
import { toast } from "react-toastify"

interface Profile {
  id: string
  username: string
  full_name: string
  description: string
  business_type: string
  profile_image: string | null
  whatsapp: string | null
  telegram: string | null
  email: string | null
  instagram: string | null
  linkedin: string | null
  twitter: string | null
  is_published: boolean
  is_premium: boolean
}

interface AffiliateProduct {
  id: string
  name: string
  image_url: string | null
  redirect_url: string
  order_index: number
}

export default function UserProfilePage() {
  const params = useParams()
  const username = params.username as string
  const [profile, setProfile] = useState<Profile | null>(null)
  const [products, setProducts] = useState<AffiliateProduct[]>([])
  const [loading, setLoading] = useState(true)
  const [showQR, setShowQR] = useState(false)

  useEffect(() => {
    const fetchProfile = async () => {
      if (!username) return

      const supabase = createSupabaseClient()
      
      try {
        // Fetch profile
        const { data: profileData, error: profileError } = await supabase
          .from('profiles')
          .select('*')
          .eq('username', username.toLowerCase())
          .eq('is_published', true)
          .single()

        if (profileError || !profileData) {
          setProfile(null)
          setLoading(false)
          return
        }

        setProfile(profileData)

        // Fetch affiliate products
        const { data: productsData, error: productsError } = await supabase
          .from('affiliate_products')
          .select('*')
          .eq('profile_id', profileData.id)
          .order('order_index', { ascending: true })

        if (productsData) {
          setProducts(productsData)
        }
      } catch (error) {
        console.error('Error fetching profile:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchProfile()
  }, [username])

  const handleContactClick = (type: string, value: string) => {
    let url = ''
    
    switch (type) {
      case 'whatsapp':
        url = `https://wa.me/${value.replace(/[^0-9]/g, '')}`
        break
      case 'telegram':
        url = `https://t.me/${value.replace('@', '')}`
        break
      case 'email':
        url = `mailto:${value}`
        break
      case 'instagram':
        url = value.startsWith('http') ? value : `https://instagram.com/${value.replace('@', '')}`
        break
      case 'linkedin':
        url = value.startsWith('http') ? value : `https://linkedin.com/in/${value}`
        break
      case 'twitter':
        url = value.startsWith('http') ? value : `https://twitter.com/${value.replace('@', '')}`
        break
      default:
        return
    }

    window.open(url, '_blank')
  }

  const handleProductClick = (url: string) => {
    window.open(url, '_blank')
  }

  const downloadQR = () => {
    const canvas = document.getElementById('qr-code') as HTMLCanvasElement
    if (canvas) {
      const url = canvas.toDataURL()
      const a = document.createElement('a')
      a.download = `${profile?.username}-qr-code.png`
      a.href = url
      a.click()
    }
  }

  const shareProfile = async () => {
    const url = window.location.href
    
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${profile?.full_name} - ${profile?.business_type}`,
          text: profile?.description,
          url: url,
        })
      } catch (error) {
        // Fallback to clipboard
        navigator.clipboard.writeText(url)
        toast.success("Profile link copied to clipboard!")
      }
    } else {
      // Fallback to clipboard
      navigator.clipboard.writeText(url)
      toast.success("Profile link copied to clipboard!")
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-300">Loading profile...</p>
        </div>
      </div>
    )
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex items-center justify-center">
        <div className="text-center max-w-md mx-auto px-4">
          <div className="text-6xl mb-4">🔍</div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
            Profile Not Found
          </h1>
          <p className="text-gray-600 dark:text-gray-300 mb-6">
            The profile you're looking for doesn't exist or hasn't been published yet.
          </p>
          <Button onClick={() => window.location.href = '/'}>
            Go to Homepage
          </Button>
        </div>
      </div>
    )
  }

  const currentUrl = typeof window !== 'undefined' ? window.location.href : ''

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="container mx-auto px-4 py-8 max-w-2xl">
        {/* Header with Share Button */}
        <div className="flex justify-end mb-6">
          <Button variant="outline" size="sm" onClick={shareProfile}>
            <Share2 className="h-4 w-4 mr-2" />
            Share
          </Button>
        </div>

        {/* Profile Header */}
        <div className="text-center mb-8">
          {profile.profile_image && (
            <div className="mb-6">
              <img
                src={profile.profile_image}
                alt={profile.full_name}
                className="w-32 h-32 rounded-full object-cover mx-auto border-4 border-white shadow-lg"
              />
            </div>
          )}
          
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-2">
            {profile.full_name}
          </h1>
          
          <p className="text-blue-600 dark:text-blue-400 font-medium text-lg mb-2">
            {profile.business_type}
          </p>
          
          <p className="text-gray-600 dark:text-gray-300 text-lg leading-relaxed max-w-xl mx-auto">
            {profile.description}
          </p>
        </div>

        {/* Contact Information */}
        <Card className="mb-8">
          <CardContent className="p-6">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4 text-center">
              Get in Touch
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {profile.whatsapp && (
                <Button
                  variant="outline"
                  className="h-14 flex items-center justify-center space-x-3 bg-green-50 hover:bg-green-100 border-green-200 text-green-700"
                  onClick={() => handleContactClick('whatsapp', profile.whatsapp!)}
                >
                  <Phone className="h-5 w-5" />
                  <span>WhatsApp</span>
                </Button>
              )}
              
              {profile.telegram && (
                <Button
                  variant="outline"
                  className="h-14 flex items-center justify-center space-x-3 bg-blue-50 hover:bg-blue-100 border-blue-200 text-blue-700"
                  onClick={() => handleContactClick('telegram', profile.telegram!)}
                >
                  <MessageSquare className="h-5 w-5" />
                  <span>Telegram</span>
                </Button>
              )}
              
              {profile.email && (
                <Button
                  variant="outline"
                  className="h-14 flex items-center justify-center space-x-3 bg-gray-50 hover:bg-gray-100 border-gray-200 text-gray-700"
                  onClick={() => handleContactClick('email', profile.email!)}
                >
                  <Mail className="h-5 w-5" />
                  <span>Email</span>
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Social Media Links */}
        {(profile.instagram || profile.linkedin || profile.twitter) && (
          <Card className="mb-8">
            <CardContent className="p-6">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4 text-center">
                Follow Me
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {profile.instagram && (
                  <Button
                    variant="outline"
                    className="h-14 flex items-center justify-center space-x-3 bg-pink-50 hover:bg-pink-100 border-pink-200 text-pink-700"
                    onClick={() => handleContactClick('instagram', profile.instagram!)}
                  >
                    <Instagram className="h-5 w-5" />
                    <span>Instagram</span>
                  </Button>
                )}
                
                {profile.linkedin && (
                  <Button
                    variant="outline"
                    className="h-14 flex items-center justify-center space-x-3 bg-blue-50 hover:bg-blue-100 border-blue-200 text-blue-700"
                    onClick={() => handleContactClick('linkedin', profile.linkedin!)}
                  >
                    <Linkedin className="h-5 w-5" />
                    <span>LinkedIn</span>
                  </Button>
                )}
                
                {profile.twitter && (
                  <Button
                    variant="outline"
                    className="h-14 flex items-center justify-center space-x-3 bg-sky-50 hover:bg-sky-100 border-sky-200 text-sky-700"
                    onClick={() => handleContactClick('twitter', profile.twitter!)}
                  >
                    <Twitter className="h-5 w-5" />
                    <span>Twitter</span>
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Affiliate Products */}
        {products.length > 0 && (
          <Card className="mb-8">
            <CardContent className="p-6">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4 text-center">
                Featured Products
              </h2>
              <div className="grid gap-4">
                {products.map((product) => (
                  <div
                    key={product.id}
                    className="border rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer bg-white dark:bg-gray-800"
                    onClick={() => handleProductClick(product.redirect_url)}
                  >
                    <div className="flex items-center space-x-4">
                      {product.image_url && (
                        <img
                          src={product.image_url}
                          alt={product.name}
                          className="w-16 h-16 rounded-lg object-cover"
                        />
                      )}
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900 dark:text-white">
                          {product.name}
                        </h3>
                        <p className="text-sm text-gray-500 flex items-center mt-1">
                          Click to view
                          <ExternalLink className="h-3 w-3 ml-1" />
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* QR Code Section */}
        <Card>
          <CardContent className="p-6 text-center">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
              Share My Profile
            </h2>
            
            {!showQR ? (
              <Button onClick={() => setShowQR(true)} className="mb-4">
                Generate QR Code
              </Button>
            ) : (
              <div className="space-y-4">
                <div className="flex justify-center">
                  <div className="bg-white p-4 rounded-lg">
                    <QRCode
                      id="qr-code"
                      value={currentUrl}
                      size={200}
                      level="M"
                      includeMargin={true}
                    />
                  </div>
                </div>
                <Button onClick={downloadQR} variant="outline">
                  <Download className="h-4 w-4 mr-2" />
                  Download QR Code
                </Button>
                <p className="text-sm text-gray-500">
                  Scan this QR code to visit my profile
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="text-center mt-12 text-sm text-gray-500">
          <p>
            Powered by{" "}
            <a href="/" className="text-blue-600 hover:text-blue-700 font-medium">
              LinkBuilder
            </a>
          </p>
        </div>
      </div>
    </div>
  )
}