import { createClient } from '@supabase/supabase-js'
import { createBrowserClient } from '@supabase/ssr'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

// Client-side Supabase client
export const supabase = createBrowserClient(supabaseUrl, supabaseAnonKey)

// Server-side Supabase client
export const createServerClient = () => {
  return createClient(supabaseUrl, supabaseAnonKey)
}

// Database types
export interface Profile {
  id: string
  user_id: string
  full_name: string
  brand_name: string
  description: string
  business_type: string
  whatsapp: string
  telegram: string
  email: string
  instagram: string
  linkedin: string
  twitter: string
  profile_image: string
  username: string
  is_paid: boolean
  created_at: string
  updated_at: string
}

export interface AffiliateProduct {
  id: string
  profile_id: string
  name: string
  image: string
  redirect_url: string
  created_at: string
}

export interface Payment {
  id: string
  profile_id: string
  razorpay_payment_id: string
  amount: number
  currency: string
  status: string
  plan_type: 'monthly' | 'yearly'
  created_at: string
}