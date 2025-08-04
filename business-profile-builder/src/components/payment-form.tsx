'use client'

import { useState } from 'react'
import { useAuth } from '@/contexts/auth-context'
import { supabase } from '@/lib/supabase'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useToast } from '@/hooks/use-toast'
import { Check, Crown, Star } from 'lucide-react'

interface PaymentFormProps {
  profileId: string
  onSuccess?: () => void
}

const plans = [
  {
    id: 'monthly',
    name: 'Monthly Plan',
    price: 300,
    currency: 'INR',
    description: 'Perfect for getting started',
    features: [
      'Unlimited profile views',
      'QR code generation',
      'Affiliate product links',
      'Basic analytics',
      'Email support'
    ],
    popular: false
  },
  {
    id: 'yearly',
    name: 'Yearly Plan',
    price: 1500,
    currency: 'INR',
    description: 'Best value for long-term',
    features: [
      'Everything in Monthly',
      'Priority support',
      'Advanced analytics',
      'Custom branding',
      '2 months free'
    ],
    popular: true
  }
]

declare global {
  interface Window {
    Razorpay: any
  }
}

export function PaymentForm({ profileId, onSuccess }: PaymentFormProps) {
  const { user } = useAuth()
  const { toast } = useToast()
  const [loading, setLoading] = useState<string | null>(null)

  const handlePayment = async (planId: string) => {
    if (!user) {
      toast({
        title: "Error",
        description: "You must be logged in to make a payment",
        variant: "destructive",
      })
      return
    }

    setLoading(planId)

    try {
      // Create payment order on your backend
      const response = await fetch('/api/create-payment', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          planId,
          profileId,
          userId: user.id,
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to create payment order')
      }

      const { orderId, amount, currency } = await response.json()

      // Initialize Razorpay
      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: amount,
        currency: currency,
        name: 'Business Profile Builder',
        description: `Subscription for ${planId === 'monthly' ? 'Monthly' : 'Yearly'} plan`,
        order_id: orderId,
        handler: async function (response: any) {
          try {
            // Verify payment on backend
            const verifyResponse = await fetch('/api/verify-payment', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_signature: response.razorpay_signature,
                profileId,
                planId,
              }),
            })

            if (!verifyResponse.ok) {
              throw new Error('Payment verification failed')
            }

            // Update profile payment status
            const { error: updateError } = await supabase
              .from('profiles')
              .update({ is_paid: true })
              .eq('id', profileId)

            if (updateError) {
              throw updateError
            }

            toast({
              title: "Payment Successful!",
              description: "Your profile is now active and published.",
            })

            onSuccess?.()
          } catch (error: any) {
            toast({
              title: "Payment Error",
              description: error.message || "Failed to verify payment",
              variant: "destructive",
            })
          }
        },
        prefill: {
          name: user.user_metadata?.full_name || '',
          email: user.email || '',
        },
        theme: {
          color: '#3B82F6',
        },
      }

      const razorpay = new window.Razorpay(options)
      razorpay.open()
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to initiate payment",
        variant: "destructive",
      })
    } finally {
      setLoading(null)
    }
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">
          Choose Your Plan
        </h1>
        <p className="text-lg text-gray-600">
          Unlock your business profile and start growing your online presence
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        {plans.map((plan) => (
          <Card
            key={plan.id}
            className={`relative ${plan.popular ? 'border-blue-500 shadow-lg' : ''}`}
          >
            {plan.popular && (
              <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                <span className="bg-blue-500 text-white px-4 py-1 rounded-full text-sm font-medium flex items-center">
                  <Star className="w-4 h-4 mr-1" />
                  Most Popular
                </span>
              </div>
            )}
            
            <CardHeader className="text-center">
              <CardTitle className="text-2xl flex items-center justify-center">
                {plan.name}
                {plan.popular && <Crown className="w-6 h-6 ml-2 text-yellow-500" />}
              </CardTitle>
              <CardDescription>{plan.description}</CardDescription>
              <div className="mt-4">
                <span className="text-4xl font-bold text-gray-900">
                  ₹{plan.price}
                </span>
                <span className="text-gray-600 ml-2">
                  /{plan.id === 'monthly' ? 'month' : 'year'}
                </span>
              </div>
            </CardHeader>
            
            <CardContent className="space-y-4">
              <ul className="space-y-3">
                {plan.features.map((feature, index) => (
                  <li key={index} className="flex items-center">
                    <Check className="w-5 h-5 text-green-500 mr-3 flex-shrink-0" />
                    <span className="text-gray-700">{feature}</span>
                  </li>
                ))}
              </ul>
              
              <Button
                onClick={() => handlePayment(plan.id)}
                disabled={loading === plan.id}
                className={`w-full ${
                  plan.popular 
                    ? 'bg-blue-600 hover:bg-blue-700' 
                    : 'bg-gray-900 hover:bg-gray-800'
                }`}
              >
                {loading === plan.id ? (
                  'Processing...'
                ) : (
                  `Subscribe ${plan.id === 'monthly' ? 'Monthly' : 'Yearly'}`
                )}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="mt-8 text-center">
        <p className="text-sm text-gray-600">
          Secure payments powered by Razorpay. Cancel anytime.
        </p>
      </div>
    </div>
  )
}