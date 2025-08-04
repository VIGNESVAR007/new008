import { createClient } from '@supabase/supabase-js'
import { createBrowserClient } from '@supabase/ssr'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export function createSupabaseClient() {
  return createBrowserClient(supabaseUrl, supabaseAnonKey)
}

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          user_id: string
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
          payment_status: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          username: string
          full_name: string
          description: string
          business_type: string
          profile_image?: string | null
          whatsapp?: string | null
          telegram?: string | null
          email?: string | null
          instagram?: string | null
          linkedin?: string | null
          twitter?: string | null
          is_published?: boolean
          is_premium?: boolean
          payment_status?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          username?: string
          full_name?: string
          description?: string
          business_type?: string
          profile_image?: string | null
          whatsapp?: string | null
          telegram?: string | null
          email?: string | null
          instagram?: string | null
          linkedin?: string | null
          twitter?: string | null
          is_published?: boolean
          is_premium?: boolean
          payment_status?: string
          created_at?: string
          updated_at?: string
        }
      }
      affiliate_products: {
        Row: {
          id: string
          profile_id: string
          name: string
          image_url: string | null
          redirect_url: string
          order_index: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          profile_id: string
          name: string
          image_url?: string | null
          redirect_url: string
          order_index?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          profile_id?: string
          name?: string
          image_url?: string | null
          redirect_url?: string
          order_index?: number
          created_at?: string
          updated_at?: string
        }
      }
      payments: {
        Row: {
          id: string
          user_id: string
          razorpay_payment_id: string
          razorpay_order_id: string
          amount: number
          currency: string
          status: string
          plan_type: string
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          razorpay_payment_id: string
          razorpay_order_id: string
          amount: number
          currency: string
          status: string
          plan_type: string
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          razorpay_payment_id?: string
          razorpay_order_id?: string
          amount?: number
          currency?: string
          status?: string
          plan_type?: string
          created_at?: string
        }
      }
    }
  }
}