import { NextRequest, NextResponse } from 'next/server'
import crypto from 'crypto'
import { createServerClient } from '@/lib/supabase'

export async function POST(request: NextRequest) {
  try {
    const {
      razorpay_payment_id,
      razorpay_order_id,
      razorpay_signature,
      profileId,
      planId,
    } = await request.json()

    // Verify signature
    const text = `${razorpay_order_id}|${razorpay_payment_id}`
    const signature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET!)
      .update(text)
      .digest('hex')

    if (signature !== razorpay_signature) {
      return NextResponse.json(
        { error: 'Invalid signature' },
        { status: 400 }
      )
    }

    // Initialize Supabase client
    const supabase = createServerClient()

    // Record payment in database
    const { error: paymentError } = await supabase
      .from('payments')
      .insert({
        profile_id: profileId,
        razorpay_payment_id,
        amount: planId === 'monthly' ? 300 : 1500,
        currency: 'INR',
        status: 'completed',
        plan_type: planId,
      })

    if (paymentError) {
      console.error('Payment recording error:', paymentError)
      return NextResponse.json(
        { error: 'Failed to record payment' },
        { status: 500 }
      )
    }

    // Update profile payment status
    const { error: profileError } = await supabase
      .from('profiles')
      .update({ is_paid: true })
      .eq('id', profileId)

    if (profileError) {
      console.error('Profile update error:', profileError)
      return NextResponse.json(
        { error: 'Failed to update profile' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      message: 'Payment verified and profile updated',
    })
  } catch (error: any) {
    console.error('Payment verification error:', error)
    return NextResponse.json(
      { error: 'Failed to verify payment' },
      { status: 500 }
    )
  }
}