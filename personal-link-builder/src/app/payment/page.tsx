"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { AuthProvider, useAuth } from "@/hooks/useAuth"
import { createSupabaseClient } from "@/lib/supabase"
import { toast } from "react-toastify"
import { 
  CheckCircle, 
  IndianRupee, 
  QrCode,
  Crown,
  Zap
} from "lucide-react"

declare global {
  interface Window {
    Razorpay: any;
  }
}

function PaymentPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [selectedPlan, setSelectedPlan] = useState<'monthly' | 'yearly'>('yearly')
  const [processing, setProcessing] = useState(false)
  const [profile, setProfile] = useState<any>(null)

  useEffect(() => {
    if (!loading && !user) {
      router.push("/auth/login")
    }
  }, [user, loading, router])

  useEffect(() => {
    // Load Razorpay script
    const script = document.createElement('script')
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
    script.async = true
    document.body.appendChild(script)

    return () => {
      document.body.removeChild(script)
    }
  }, [])

  useEffect(() => {
    const fetchProfile = async () => {
      if (user) {
        const supabase = createSupabaseClient()
        const { data, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('user_id', user.id)
          .single()

        if (data) {
          setProfile(data)
        } else if (error) {
          toast.error("Profile not found. Please complete onboarding first.")
          router.push("/onboarding")
        }
      }
    }

    fetchProfile()
  }, [user, router])

  const createRazorpayOrder = async (amount: number, planType: string) => {
    try {
      const response = await fetch('/api/create-order', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: amount * 100, // Convert to paise
          currency: 'INR',
          planType,
        }),
      })

      const order = await response.json()
      return order
    } catch (error) {
      console.error('Error creating order:', error)
      throw error
    }
  }

  const handlePayment = async () => {
    if (!user || !profile) {
      toast.error("Please complete your profile first")
      return
    }

    setProcessing(true)

    try {
      const amount = selectedPlan === 'monthly' ? 300 : 1500
      const order = await createRazorpayOrder(amount, selectedPlan)

      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: order.amount,
        currency: order.currency,
        name: 'LinkBuilder',
        description: `${selectedPlan === 'monthly' ? 'Monthly' : 'Yearly'} Plan`,
        order_id: order.id,
        handler: async function (response: any) {
          try {
            // Verify payment
            const verifyResponse = await fetch('/api/verify-payment', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                user_id: user.id,
                plan_type: selectedPlan,
                amount,
              }),
            })

            const verifyResult = await verifyResponse.json()

            if (verifyResult.success) {
              // Update profile to premium
              const supabase = createSupabaseClient()
              await supabase
                .from('profiles')
                .update({
                  is_premium: true,
                  is_published: true,
                  payment_status: 'completed'
                })
                .eq('user_id', user.id)

              toast.success("Payment successful! Your profile is now live!")
              router.push("/dashboard")
            } else {
              toast.error("Payment verification failed")
            }
          } catch (error) {
            console.error('Payment verification error:', error)
            toast.error("Payment verification failed")
          }
        },
        prefill: {
          name: profile.full_name,
          email: user.email,
        },
        theme: {
          color: '#3B82F6',
        },
        modal: {
          ondismiss: function() {
            setProcessing(false)
          }
        }
      }

      const razorpay = new window.Razorpay(options)
      razorpay.open()
    } catch (error) {
      console.error('Payment error:', error)
      toast.error("Failed to initiate payment")
    } finally {
      setProcessing(false)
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
      <div className="container mx-auto px-4 max-w-4xl">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center space-x-2 mb-4">
            <QrCode className="h-8 w-8 text-blue-600" />
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">LinkBuilder</h1>
          </div>
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
            Choose Your Plan
          </h2>
          <p className="text-lg text-gray-600 dark:text-gray-300">
            Select a plan to activate your professional profile
          </p>
        </div>

        {/* Profile Preview */}
        {profile && (
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 mb-8 border">
            <div className="flex items-center space-x-4">
              {profile.profile_image && (
                <img
                  src={profile.profile_image}
                  alt={profile.full_name}
                  className="w-16 h-16 rounded-full object-cover"
                />
              )}
              <div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                  {profile.full_name}
                </h3>
                <p className="text-gray-600 dark:text-gray-300">
                  @{profile.username}
                </p>
                <p className="text-sm text-gray-500">
                  {profile.business_type}
                </p>
              </div>
            </div>
            <p className="mt-4 text-gray-600 dark:text-gray-300">
              {profile.description}
            </p>
          </div>
        )}

        {/* Pricing Plans */}
        <div className="grid md:grid-cols-2 gap-8 mb-8">
          {/* Monthly Plan */}
          <Card 
            className={`cursor-pointer transition-all ${
              selectedPlan === 'monthly' 
                ? 'ring-2 ring-blue-500 shadow-lg' 
                : 'hover:shadow-md'
            }`}
            onClick={() => setSelectedPlan('monthly')}
          >
            <CardHeader className="text-center">
              <div className="flex items-center justify-center mb-2">
                <Zap className="h-6 w-6 text-blue-600 mr-2" />
                <CardTitle className="text-2xl">Monthly Plan</CardTitle>
              </div>
              <div className="text-4xl font-bold text-blue-600 dark:text-blue-400 my-4">
                ₹300<span className="text-lg text-gray-500">/month</span>
              </div>
              <CardDescription>
                Perfect for getting started
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                <CheckCircle className="h-5 w-5 text-green-500" />
                <span>Professional profile page</span>
              </div>
              <div className="flex items-center gap-3">
                <CheckCircle className="h-5 w-5 text-green-500" />
                <span>Unlimited affiliate products</span>
              </div>
              <div className="flex items-center gap-3">
                <CheckCircle className="h-5 w-5 text-green-500" />
                <span>QR code generation</span>
              </div>
              <div className="flex items-center gap-3">
                <CheckCircle className="h-5 w-5 text-green-500" />
                <span>Mobile optimized design</span>
              </div>
              <div className="flex items-center gap-3">
                <CheckCircle className="h-5 w-5 text-green-500" />
                <span>Social media integration</span>
              </div>
            </CardContent>
          </Card>

          {/* Yearly Plan */}
          <Card 
            className={`cursor-pointer transition-all relative ${
              selectedPlan === 'yearly' 
                ? 'ring-2 ring-blue-500 shadow-lg' 
                : 'hover:shadow-md'
            }`}
            onClick={() => setSelectedPlan('yearly')}
          >
            <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
              <span className="bg-gradient-to-r from-blue-500 to-purple-500 text-white px-6 py-2 rounded-full text-sm font-medium flex items-center">
                <Crown className="h-4 w-4 mr-1" />
                Best Value
              </span>
            </div>
            <CardHeader className="text-center pt-8">
              <div className="flex items-center justify-center mb-2">
                <Crown className="h-6 w-6 text-purple-600 mr-2" />
                <CardTitle className="text-2xl">Yearly Plan</CardTitle>
              </div>
              <div className="text-4xl font-bold text-purple-600 dark:text-purple-400 my-4">
                ₹1,500<span className="text-lg text-gray-500">/year</span>
              </div>
              <div className="text-green-600 font-medium text-lg">
                Save ₹2,100!
              </div>
              <CardDescription>
                Best value for serious entrepreneurs
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                <CheckCircle className="h-5 w-5 text-green-500" />
                <span>Everything in Monthly plan</span>
              </div>
              <div className="flex items-center gap-3">
                <CheckCircle className="h-5 w-5 text-green-500" />
                <span>Priority customer support</span>
              </div>
              <div className="flex items-center gap-3">
                <CheckCircle className="h-5 w-5 text-green-500" />
                <span>Advanced analytics (coming soon)</span>
              </div>
              <div className="flex items-center gap-3">
                <CheckCircle className="h-5 w-5 text-green-500" />
                <span>Custom domain option (coming soon)</span>
              </div>
              <div className="flex items-center gap-3">
                <CheckCircle className="h-5 w-5 text-green-500" />
                <span>Premium themes (coming soon)</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Payment Summary */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Payment Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex justify-between items-center text-lg">
              <span>
                {selectedPlan === 'monthly' ? 'Monthly Plan' : 'Yearly Plan'}
              </span>
              <span className="font-bold">
                ₹{selectedPlan === 'monthly' ? '300' : '1,500'}
              </span>
            </div>
            {selectedPlan === 'yearly' && (
              <div className="text-sm text-green-600 mt-2">
                You're saving ₹2,100 compared to monthly billing!
              </div>
            )}
          </CardContent>
        </Card>

        {/* Payment Button */}
        <div className="text-center">
          <Button
            size="lg"
            onClick={handlePayment}
            disabled={processing}
            className="px-12 py-4 text-lg"
          >
            {processing ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                Processing...
              </>
            ) : (
              <>
                <IndianRupee className="h-5 w-5 mr-2" />
                Pay ₹{selectedPlan === 'monthly' ? '300' : '1,500'}
              </>
            )}
          </Button>
          <p className="text-sm text-gray-500 mt-4">
            Secure payment powered by Razorpay
          </p>
          <p className="text-xs text-gray-400 mt-2">
            Your profile will be activated immediately after successful payment
          </p>
        </div>

        {/* Security Notice */}
        <div className="mt-12 text-center">
          <div className="inline-flex items-center space-x-2 text-sm text-gray-500">
            <CheckCircle className="h-4 w-4 text-green-500" />
            <span>256-bit SSL encryption</span>
            <span>•</span>
            <span>PCI DSS compliant</span>
            <span>•</span>
            <span>100% secure payments</span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function Payment() {
  return (
    <AuthProvider>
      <PaymentPage />
    </AuthProvider>
  )
}