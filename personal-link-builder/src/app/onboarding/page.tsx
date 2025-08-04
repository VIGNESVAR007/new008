"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { AuthProvider, useAuth } from "@/hooks/useAuth"
import { createSupabaseClient } from "@/lib/supabase"
import { toast } from "react-toastify"
import { 
  User, 
  Briefcase, 
  MessageSquare, 
  Phone, 
  Mail, 
  Instagram, 
  Linkedin, 
  Twitter,
  Plus,
  Trash2,
  Upload,
  QrCode
} from "lucide-react"

interface AffiliateProduct {
  name: string
  imageUrl: string
  redirectUrl: string
}

function OnboardingForm() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [submitting, setSubmitting] = useState(false)

  // Profile fields
  const [fullName, setFullName] = useState("")
  const [username, setUsername] = useState("")
  const [description, setDescription] = useState("")
  const [businessType, setBusinessType] = useState("")
  const [profileImage, setProfileImage] = useState("")

  // Contact fields
  const [whatsapp, setWhatsapp] = useState("")
  const [telegram, setTelegram] = useState("")
  const [email, setEmail] = useState("")

  // Social media fields
  const [instagram, setInstagram] = useState("")
  const [linkedin, setLinkedin] = useState("")
  const [twitter, setTwitter] = useState("")

  // Affiliate products
  const [affiliateProducts, setAffiliateProducts] = useState<AffiliateProduct[]>([
    { name: "", imageUrl: "", redirectUrl: "" }
  ])

  const [usernameAvailable, setUsernameAvailable] = useState<boolean | null>(null)
  const [checkingUsername, setCheckingUsername] = useState(false)

  useEffect(() => {
    if (!loading && !user) {
      router.push("/auth/login")
    }
  }, [user, loading, router])

  useEffect(() => {
    if (user?.email) {
      setEmail(user.email)
    }
  }, [user])

  const checkUsernameAvailability = async (username: string) => {
    if (!username || username.length < 3) {
      setUsernameAvailable(null)
      return
    }

    setCheckingUsername(true)
    const supabase = createSupabaseClient()

    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('username')
        .eq('username', username.toLowerCase())
        .single()

      if (error && error.code === 'PGRST116') {
        // No rows returned, username is available
        setUsernameAvailable(true)
      } else if (data) {
        // Username exists
        setUsernameAvailable(false)
      }
    } catch (error) {
      console.error('Error checking username:', error)
    } finally {
      setCheckingUsername(false)
    }
  }

  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      if (username) {
        checkUsernameAvailability(username)
      }
    }, 500)

    return () => clearTimeout(debounceTimer)
  }, [username])

  const addAffiliateProduct = () => {
    setAffiliateProducts([...affiliateProducts, { name: "", imageUrl: "", redirectUrl: "" }])
  }

  const removeAffiliateProduct = (index: number) => {
    setAffiliateProducts(affiliateProducts.filter((_, i) => i !== index))
  }

  const updateAffiliateProduct = (index: number, field: keyof AffiliateProduct, value: string) => {
    const updated = [...affiliateProducts]
    updated[index][field] = value
    setAffiliateProducts(updated)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!user) {
      toast.error("You must be logged in to create a profile")
      return
    }

    if (!usernameAvailable) {
      toast.error("Please choose an available username")
      return
    }

    setSubmitting(true)
    const supabase = createSupabaseClient()

    try {
      // Create profile
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .insert({
          user_id: user.id,
          username: username.toLowerCase(),
          full_name: fullName,
          description,
          business_type: businessType,
          profile_image: profileImage || null,
          whatsapp: whatsapp || null,
          telegram: telegram || null,
          email: email || null,
          instagram: instagram || null,
          linkedin: linkedin || null,
          twitter: twitter || null,
          is_published: false,
          is_premium: false,
          payment_status: 'pending'
        })
        .select()
        .single()

      if (profileError) {
        throw profileError
      }

      // Create affiliate products
      const validProducts = affiliateProducts.filter(
        product => product.name && product.redirectUrl
      )

      if (validProducts.length > 0) {
        const productsToInsert = validProducts.map((product, index) => ({
          profile_id: profile.id,
          name: product.name,
          image_url: product.imageUrl || null,
          redirect_url: product.redirectUrl,
          order_index: index
        }))

        const { error: productsError } = await supabase
          .from('affiliate_products')
          .insert(productsToInsert)

        if (productsError) {
          throw productsError
        }
      }

      toast.success("Profile created successfully! Redirecting to payment...")
      router.push("/payment")
    } catch (error: any) {
      console.error('Error creating profile:', error)
      toast.error(error.message || "Failed to create profile")
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-300">Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 py-12">
      <div className="container mx-auto px-4 max-w-2xl">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center space-x-2 mb-4">
            <QrCode className="h-8 w-8 text-blue-600" />
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">LinkBuilder</h1>
          </div>
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-2">
            Create Your Profile
          </h2>
          <p className="text-lg text-gray-600 dark:text-gray-300">
            Fill out the form below to create your professional business profile
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Basic Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Basic Information
              </CardTitle>
              <CardDescription>
                Tell us about yourself and your business
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label htmlFor="fullName" className="text-sm font-medium">
                    Full Name / Brand Name *
                  </label>
                  <Input
                    id="fullName"
                    placeholder="Enter your full name or brand name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label htmlFor="username" className="text-sm font-medium">
                    Username *
                  </label>
                  <div className="relative">
                    <Input
                      id="username"
                      placeholder="Choose a unique username"
                      value={username}
                      onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9]/g, ''))}
                      required
                      minLength={3}
                    />
                    {checkingUsername && (
                      <div className="absolute right-3 top-3">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                      </div>
                    )}
                  </div>
                  {username && !checkingUsername && (
                    <p className={`text-xs ${usernameAvailable ? 'text-green-600' : 'text-red-600'}`}>
                      {usernameAvailable ? '✓ Username available' : '✗ Username taken'}
                    </p>
                  )}
                  <p className="text-xs text-gray-500">
                    Your page will be available at: yourdomain.com/{username}
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <label htmlFor="description" className="text-sm font-medium">
                  Short Description *
                </label>
                <Textarea
                  id="description"
                  placeholder="Brief description about yourself or your business"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  required
                  maxLength={200}
                />
                <p className="text-xs text-gray-500">
                  {description.length}/200 characters
                </p>
              </div>

              <div className="space-y-2">
                <label htmlFor="businessType" className="text-sm font-medium">
                  What do you do? *
                </label>
                <Input
                  id="businessType"
                  placeholder="e.g., Freelance Designer, Digital Marketer, Consultant"
                  value={businessType}
                  onChange={(e) => setBusinessType(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="profileImage" className="text-sm font-medium">
                  Profile Image URL (optional)
                </label>
                <Input
                  id="profileImage"
                  type="url"
                  placeholder="https://example.com/your-photo.jpg"
                  value={profileImage}
                  onChange={(e) => setProfileImage(e.target.value)}
                />
                <p className="text-xs text-gray-500">
                  Upload your image to any image hosting service and paste the URL here
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Contact Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Phone className="h-5 w-5" />
                Contact Information
              </CardTitle>
              <CardDescription>
                How can people reach you?
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label htmlFor="whatsapp" className="text-sm font-medium">
                    WhatsApp Number
                  </label>
                  <Input
                    id="whatsapp"
                    placeholder="+91 9876543210"
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <label htmlFor="telegram" className="text-sm font-medium">
                    Telegram Username
                  </label>
                  <Input
                    id="telegram"
                    placeholder="@yourusername"
                    value={telegram}
                    onChange={(e) => setTelegram(e.target.value)}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label htmlFor="email" className="text-sm font-medium">
                  Email Address
                </label>
                <Input
                  id="email"
                  type="email"
                  placeholder="your@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </CardContent>
          </Card>

          {/* Social Media */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Instagram className="h-5 w-5" />
                Social Media Links
              </CardTitle>
              <CardDescription>
                Connect your social media profiles
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label htmlFor="instagram" className="text-sm font-medium">
                  Instagram Profile
                </label>
                <Input
                  id="instagram"
                  placeholder="https://instagram.com/yourusername"
                  value={instagram}
                  onChange={(e) => setInstagram(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="linkedin" className="text-sm font-medium">
                  LinkedIn Profile
                </label>
                <Input
                  id="linkedin"
                  placeholder="https://linkedin.com/in/yourusername"
                  value={linkedin}
                  onChange={(e) => setLinkedin(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="twitter" className="text-sm font-medium">
                  Twitter/X Profile
                </label>
                <Input
                  id="twitter"
                  placeholder="https://twitter.com/yourusername"
                  value={twitter}
                  onChange={(e) => setTwitter(e.target.value)}
                />
              </div>
            </CardContent>
          </Card>

          {/* Affiliate Products */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Briefcase className="h-5 w-5" />
                Affiliate Products
              </CardTitle>
              <CardDescription>
                Add products or services you want to promote
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {affiliateProducts.map((product, index) => (
                <div key={index} className="border rounded-lg p-4 space-y-4">
                  <div className="flex justify-between items-center">
                    <h4 className="font-medium">Product {index + 1}</h4>
                    {affiliateProducts.length > 1 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeAffiliateProduct(index)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                  
                  <div className="space-y-3">
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Product Name</label>
                      <Input
                        placeholder="Enter product name"
                        value={product.name}
                        onChange={(e) => updateAffiliateProduct(index, 'name', e.target.value)}
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Product Image URL (optional)</label>
                      <Input
                        type="url"
                        placeholder="https://example.com/product-image.jpg"
                        value={product.imageUrl}
                        onChange={(e) => updateAffiliateProduct(index, 'imageUrl', e.target.value)}
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Redirect URL</label>
                      <Input
                        type="url"
                        placeholder="https://example.com/affiliate-link"
                        value={product.redirectUrl}
                        onChange={(e) => updateAffiliateProduct(index, 'redirectUrl', e.target.value)}
                      />
                    </div>
                  </div>
                </div>
              ))}
              
              <Button
                type="button"
                variant="outline"
                onClick={addAffiliateProduct}
                className="w-full"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Another Product
              </Button>
            </CardContent>
          </Card>

          {/* Submit */}
          <div className="text-center">
            <Button
              type="submit"
              size="lg"
              disabled={submitting || !usernameAvailable}
              className="px-12 py-3"
            >
              {submitting ? "Creating Profile..." : "Generate My Site"}
            </Button>
            <p className="text-sm text-gray-500 mt-4">
              After creating your profile, you'll be redirected to complete payment
            </p>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function OnboardingPage() {
  return (
    <AuthProvider>
      <OnboardingForm />
    </AuthProvider>
  )
}