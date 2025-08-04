'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/contexts/auth-context'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useToast } from '@/hooks/use-toast'
import { generateUsername, validateUsername } from '@/lib/utils'
import { User, Camera, Plus, X } from 'lucide-react'

const onboardingSchema = z.object({
  fullName: z.string().min(2, 'Full name must be at least 2 characters'),
  brandName: z.string().min(2, 'Brand name must be at least 2 characters'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  businessType: z.string().min(2, 'Business type is required'),
  whatsapp: z.string().regex(/^[6-9]\d{9}$/, 'Please enter a valid Indian phone number'),
  telegram: z.string().optional(),
  email: z.string().email('Please enter a valid email'),
  instagram: z.string().optional(),
  linkedin: z.string().optional(),
  twitter: z.string().optional(),
  username: z.string().min(3, 'Username must be at least 3 characters').max(20, 'Username must be less than 20 characters'),
})

type OnboardingFormData = z.infer<typeof onboardingSchema>

interface OnboardingFormProps {
  onSuccess?: () => void
}

export function OnboardingForm({ onSuccess }: OnboardingFormProps) {
  const { user } = useAuth()
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [profileImage, setProfileImage] = useState<File | null>(null)
  const [profileImagePreview, setProfileImagePreview] = useState<string>('')

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<OnboardingFormData>({
    resolver: zodResolver(onboardingSchema),
  })

  const fullName = watch('fullName')
  const brandName = watch('brandName')

  // Auto-generate username when name changes
  const handleNameChange = (field: 'fullName' | 'brandName', value: string) => {
    setValue(field, value)
    if (field === 'fullName' || field === 'brandName') {
      const generatedUsername = generateUsername(value || fullName || brandName)
      setValue('username', generatedUsername)
    }
  }

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        toast({
          title: "File too large",
          description: "Please select an image smaller than 5MB",
          variant: "destructive",
        })
        return
      }
      
      setProfileImage(file)
      const reader = new FileReader()
      reader.onload = (e) => {
        setProfileImagePreview(e.target?.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const removeImage = () => {
    setProfileImage(null)
    setProfileImagePreview('')
  }

  const onSubmit = async (data: OnboardingFormData) => {
    if (!user) {
      toast({
        title: "Error",
        description: "You must be logged in to create a profile",
        variant: "destructive",
      })
      return
    }

    setLoading(true)

    try {
      // Check if username is available
      const { data: existingProfile } = await supabase
        .from('profiles')
        .select('username')
        .eq('username', data.username)
        .single()

      if (existingProfile) {
        toast({
          title: "Username taken",
          description: "This username is already taken. Please choose another one.",
          variant: "destructive",
        })
        return
      }

      // Upload profile image if provided
      let profileImageUrl = ''
      if (profileImage) {
        const fileExt = profileImage.name.split('.').pop()
        const fileName = `${user.id}-${Date.now()}.${fileExt}`
        
        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('profile-images')
          .upload(fileName, profileImage)

        if (uploadError) {
          throw uploadError
        }

        const { data: { publicUrl } } = supabase.storage
          .from('profile-images')
          .getPublicUrl(fileName)
        
        profileImageUrl = publicUrl
      }

      // Create profile
      const { error: profileError } = await supabase
        .from('profiles')
        .insert({
          user_id: user.id,
          full_name: data.fullName,
          brand_name: data.brandName,
          description: data.description,
          business_type: data.businessType,
          whatsapp: data.whatsapp,
          telegram: data.telegram || '',
          email: data.email,
          instagram: data.instagram || '',
          linkedin: data.linkedin || '',
          twitter: data.twitter || '',
          profile_image: profileImageUrl,
          username: data.username,
          is_paid: false,
        })

      if (profileError) {
        throw profileError
      }

      toast({
        title: "Profile created!",
        description: "Your business profile has been created successfully.",
      })

      onSuccess?.()
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to create profile",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="text-2xl text-center">Create Your Business Profile</CardTitle>
        <CardDescription className="text-center">
          Set up your professional profile in under 5 minutes
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Profile Image */}
          <div className="space-y-2">
            <Label>Profile Image (Optional)</Label>
            <div className="flex items-center space-x-4">
              <div className="relative">
                {profileImagePreview ? (
                  <div className="relative">
                    <img
                      src={profileImagePreview}
                      alt="Profile preview"
                      className="w-20 h-20 rounded-full object-cover border-2 border-gray-200"
                    />
                    <button
                      type="button"
                      onClick={removeImage}
                      className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ) : (
                  <label className="w-20 h-20 border-2 border-dashed border-gray-300 rounded-full flex items-center justify-center cursor-pointer hover:border-gray-400">
                    <Camera className="w-6 h-6 text-gray-400" />
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </label>
                )}
              </div>
              <div className="flex-1">
                <p className="text-sm text-gray-600">
                  Upload a professional photo (max 5MB)
                </p>
              </div>
            </div>
          </div>

          {/* Basic Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="fullName">Full Name *</Label>
              <Input
                id="fullName"
                {...register('fullName')}
                onChange={(e) => handleNameChange('fullName', e.target.value)}
                placeholder="Your full name"
              />
              {errors.fullName && (
                <p className="text-sm text-red-500">{errors.fullName.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="brandName">Brand/Business Name *</Label>
              <Input
                id="brandName"
                {...register('brandName')}
                onChange={(e) => handleNameChange('brandName', e.target.value)}
                placeholder="Your brand name"
              />
              {errors.brandName && (
                <p className="text-sm text-red-500">{errors.brandName.message}</p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Short Description *</Label>
            <textarea
              {...register('description')}
              placeholder="Tell people what you do..."
              className="w-full h-24 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {errors.description && (
              <p className="text-sm text-red-500">{errors.description.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="businessType">What do you do? *</Label>
            <Input
              id="businessType"
              {...register('businessType')}
              placeholder="e.g., Freelance Designer, Digital Marketing, E-commerce"
            />
            {errors.businessType && (
              <p className="text-sm text-red-500">{errors.businessType.message}</p>
            )}
          </div>

          {/* Contact Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Contact Information</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="whatsapp">WhatsApp Number *</Label>
                <Input
                  id="whatsapp"
                  {...register('whatsapp')}
                  placeholder="9876543210"
                />
                {errors.whatsapp && (
                  <p className="text-sm text-red-500">{errors.whatsapp.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="telegram">Telegram (Optional)</Label>
                <Input
                  id="telegram"
                  {...register('telegram')}
                  placeholder="@username"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email *</Label>
              <Input
                id="email"
                type="email"
                {...register('email')}
                placeholder="your@email.com"
              />
              {errors.email && (
                <p className="text-sm text-red-500">{errors.email.message}</p>
              )}
            </div>
          </div>

          {/* Social Media */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Social Media (Optional)</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="instagram">Instagram</Label>
                <Input
                  id="instagram"
                  {...register('instagram')}
                  placeholder="@username"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="linkedin">LinkedIn</Label>
                <Input
                  id="linkedin"
                  {...register('linkedin')}
                  placeholder="linkedin.com/in/username"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="twitter">Twitter</Label>
                <Input
                  id="twitter"
                  {...register('twitter')}
                  placeholder="@username"
                />
              </div>
            </div>
          </div>

          {/* Username */}
          <div className="space-y-2">
            <Label htmlFor="username">Custom Username *</Label>
            <div className="flex items-center space-x-2">
              <span className="text-gray-500">yourdomain.com/</span>
              <Input
                id="username"
                {...register('username')}
                placeholder="username"
                className="flex-1"
              />
            </div>
            {errors.username && (
              <p className="text-sm text-red-500">{errors.username.message}</p>
            )}
            <p className="text-sm text-gray-600">
              This will be your unique profile URL
            </p>
          </div>

          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? 'Creating Profile...' : 'Generate My Site'}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}