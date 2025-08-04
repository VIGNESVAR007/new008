import { NextRequest, NextResponse } from 'next/server'
import Razorpay from 'razorpay'

const razorpay = new Razorpay({
  key_id: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID!,
  key_secret: process.env.RAZORPAY_KEY_SECRET!,
})

export async function POST(request: NextRequest) {
  try {
    const { planId, profileId, userId } = await request.json()

    const plans = {
      monthly: { amount: 30000, currency: 'INR' }, // 300 INR in paise
      yearly: { amount: 150000, currency: 'INR' }, // 1500 INR in paise
    }

    const plan = plans[planId as keyof typeof plans]
    if (!plan) {
      return NextResponse.json(
        { error: 'Invalid plan' },
        { status: 400 }
      )
    }

    const options = {
      amount: plan.amount,
      currency: plan.currency,
      receipt: `profile_${profileId}_${Date.now()}`,
      notes: {
        profileId,
        userId,
        planId,
      },
    }

    const order = await razorpay.orders.create(options)

    return NextResponse.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
    })
  } catch (error: any) {
    console.error('Payment creation error:', error)
    return NextResponse.json(
      { error: 'Failed to create payment order' },
      { status: 500 }
    )
  }
}