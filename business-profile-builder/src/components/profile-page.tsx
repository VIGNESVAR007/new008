'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { Profile, AffiliateProduct } from '@/lib/supabase'
import { QRCodeComponent } from '@/components/qr-code'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { 
  MessageCircle, 
  Mail, 
  Instagram, 
  Linkedin, 
  Twitter, 
  ExternalLink,
  Download,
  Share2,
  Phone,
  Send
} from 'lucide-react'

interface ProfilePageProps {
  username: string
}

export function ProfilePage({ username }: ProfilePageProps) {
  const [profile, setProfile] = useState<Profile | null>(null)
  const [products, setProducts] = useState<AffiliateProduct[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        // Fetch profile
        const { data: profileData, error: profileError } = await supabase
          .from('profiles')
          .select('*')
          .eq('username', username)
          .single()

        if (profileError) {
          throw profileError
        }

        if (!profileData) {
          setError('Profile not found')
          return
        }

        setProfile(profileData)

        // Fetch affiliate products
        const { data: productsData, error: productsError } = await supabase
          .from('affiliate_products')
          .select('*')
          .eq('profile_id', profileData.id)
          .order('created_at', { ascending: false })

        if (productsError) {
          console.error('Error fetching products:', productsError)
        } else {
          setProducts(productsData || [])
        }
      } catch (error: any) {
        setError(error.message)
      } finally {
        setLoading(false)
      }
    }

    fetchProfile()
  }, [username])

  const handleContact = (type: string, value: string) => {
    switch (type) {
      case 'whatsapp':
        window.open(`https://wa.me/91${value}`, '_blank')
        break
      case 'telegram':
        window.open(`https://t.me/${value.replace('@', '')}`, '_blank')
        break
      case 'email':
        window.open(`mailto:${value}`, '_blank')
        break
      case 'instagram':
        window.open(`https://instagram.com/${value.replace('@', '')}`, '_blank')
        break
      case 'linkedin':
        window.open(value, '_blank')
        break
      case 'twitter':
        window.open(`https://twitter.com/${value.replace('@', '')}`, '_blank')
        break
    }
  }

  const handleShare = async () => {
    const url = window.location.href
    
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${profile?.full_name}'s Profile`,
          text: `Check out ${profile?.full_name}'s profile!`,
          url: url,
        })
      } catch (error) {
        console.error('Error sharing:', error)
      }
    } else {
      // Fallback: copy to clipboard
      try {
        await navigator.clipboard.writeText(url)
        // You can add a toast notification here
      } catch (error) {
        console.error('Error copying to clipboard:', error)
      }
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-gray-900"></div>
      </div>
    )
  }

  if (error || !profile) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="w-full max-w-md mx-auto">
          <CardContent className="text-center py-8">
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Profile Not Found</h1>
            <p className="text-gray-600">The profile you're looking for doesn't exist.</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  const profileUrl = `${window.location.origin}/${username}`

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8 px-4">
      <div className="max-w-md mx-auto space-y-6">
        {/* Profile Header */}
        <Card className="text-center">
          <CardContent className="pt-6">
            {profile.profile_image ? (
              <img
                src={profile.profile_image}
                alt={profile.full_name}
                className="w-24 h-24 rounded-full mx-auto mb-4 object-cover border-4 border-white shadow-lg"
              />
            ) : (
              <div className="w-24 h-24 rounded-full mx-auto mb-4 bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-2xl font-bold">
                {profile.full_name.charAt(0).toUpperCase()}
              </div>
            )}
            
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              {profile.full_name}
            </h1>
            
            <p className="text-lg font-medium text-gray-700 mb-2">
              {profile.brand_name}
            </p>
            
            <p className="text-gray-600 mb-4">
              {profile.business_type}
            </p>
            
            <p className="text-gray-700 leading-relaxed">
              {profile.description}
            </p>
          </CardContent>
        </Card>

        {/* Contact Buttons */}
        <Card>
          <CardHeader>
            <CardTitle className="text-center">Get in Touch</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {profile.whatsapp && (
              <Button
                onClick={() => handleContact('whatsapp', profile.whatsapp)}
                className="w-full bg-green-600 hover:bg-green-700"
              >
                <MessageCircle className="w-4 h-4 mr-2" />
                WhatsApp
              </Button>
            )}
            
            {profile.telegram && (
              <Button
                onClick={() => handleContact('telegram', profile.telegram)}
                className="w-full bg-blue-600 hover:bg-blue-700"
              >
                <Send className="w-4 h-4 mr-2" />
                Telegram
              </Button>
            )}
            
            {profile.email && (
              <Button
                onClick={() => handleContact('email', profile.email)}
                className="w-full bg-gray-600 hover:bg-gray-700"
              >
                <Mail className="w-4 h-4 mr-2" />
                Email
              </Button>
            )}
          </CardContent>
        </Card>

        {/* Social Media */}
        {(profile.instagram || profile.linkedin || profile.twitter) && (
          <Card>
            <CardHeader>
              <CardTitle className="text-center">Follow Me</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex justify-center space-x-4">
                {profile.instagram && (
                  <Button
                    onClick={() => handleContact('instagram', profile.instagram)}
                    size="icon"
                    className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
                  >
                    <Instagram className="w-4 h-4" />
                  </Button>
                )}
                
                {profile.linkedin && (
                  <Button
                    onClick={() => handleContact('linkedin', profile.linkedin)}
                    size="icon"
                    className="bg-blue-600 hover:bg-blue-700"
                  >
                    <Linkedin className="w-4 h-4" />
                  </Button>
                )}
                
                {profile.twitter && (
                  <Button
                    onClick={() => handleContact('twitter', profile.twitter)}
                    size="icon"
                    className="bg-sky-500 hover:bg-sky-600"
                  >
                    <Twitter className="w-4 h-4" />
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Affiliate Products */}
        {products.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-center">Recommended Products</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {products.map((product) => (
                <Card key={product.id} className="overflow-hidden">
                  <CardContent className="p-0">
                    {product.image && (
                      <img
                        src={product.image}
                        alt={product.name}
                        className="w-full h-32 object-cover"
                      />
                    )}
                    <div className="p-4">
                      <h3 className="font-semibold text-gray-900 mb-2">
                        {product.name}
                      </h3>
                      <Button
                        onClick={() => window.open(product.redirect_url, '_blank')}
                        className="w-full"
                      >
                        <ExternalLink className="w-4 h-4 mr-2" />
                        View Product
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </CardContent>
          </Card>
        )}

        {/* QR Code */}
        <QRCodeComponent url={profileUrl} username={username} />

        {/* Share Button */}
        <Button
          onClick={handleShare}
          variant="outline"
          className="w-full"
        >
          <Share2 className="w-4 h-4 mr-2" />
          Share Profile
        </Button>
      </div>
    </div>
  )
}