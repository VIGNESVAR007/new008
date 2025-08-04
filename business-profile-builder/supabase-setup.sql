-- Business Profile Builder Database Setup
-- Run this in your Supabase SQL editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create profiles table
CREATE TABLE profiles (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  brand_name TEXT NOT NULL,
  description TEXT NOT NULL,
  business_type TEXT NOT NULL,
  whatsapp TEXT,
  telegram TEXT,
  email TEXT NOT NULL,
  instagram TEXT,
  linkedin TEXT,
  twitter TEXT,
  profile_image TEXT,
  username TEXT UNIQUE NOT NULL,
  is_paid BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create affiliate_products table
CREATE TABLE affiliate_products (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  image TEXT,
  redirect_url TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create payments table
CREATE TABLE payments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  razorpay_payment_id TEXT NOT NULL,
  amount INTEGER NOT NULL,
  currency TEXT NOT NULL,
  status TEXT NOT NULL,
  plan_type TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE affiliate_products ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view their own profile" ON profiles
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own profile" ON profiles
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own profile" ON profiles
  FOR UPDATE USING (auth.uid() = user_id);

-- Public read access for profile pages (by username)
CREATE POLICY "Public can view profiles by username" ON profiles
  FOR SELECT USING (true);

-- Affiliate products policies
CREATE POLICY "Users can manage their own products" ON affiliate_products
  FOR ALL USING (profile_id IN (
    SELECT id FROM profiles WHERE user_id = auth.uid()
  ));

-- Public read access for products
CREATE POLICY "Public can view products" ON affiliate_products
  FOR SELECT USING (true);

-- Payments policies
CREATE POLICY "Users can view their own payments" ON payments
  FOR SELECT USING (profile_id IN (
    SELECT id FROM profiles WHERE user_id = auth.uid()
  ));

CREATE POLICY "Users can insert their own payments" ON payments
  FOR INSERT WITH CHECK (profile_id IN (
    SELECT id FROM profiles WHERE user_id = auth.uid()
  ));

-- Create indexes for better performance
CREATE INDEX idx_profiles_user_id ON profiles(user_id);
CREATE INDEX idx_profiles_username ON profiles(username);
CREATE INDEX idx_affiliate_products_profile_id ON affiliate_products(profile_id);
CREATE INDEX idx_payments_profile_id ON payments(profile_id);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger for profiles table
CREATE TRIGGER update_profiles_updated_at 
    BEFORE UPDATE ON profiles 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- Insert sample data (optional - for testing)
-- INSERT INTO profiles (user_id, full_name, brand_name, description, business_type, whatsapp, email, username)
-- VALUES (
--   '00000000-0000-0000-0000-000000000000', -- Replace with actual user ID
--   'John Doe',
--   'John\'s Digital Services',
--   'Professional digital marketing and web development services for small businesses.',
--   'Digital Marketing',
--   '9876543210',
--   'john@example.com',
--   'johndoe'
-- );