# Business Profile Builder

A modern, mobile-optimized one-page website builder for Indian freelancers, influencers, and small businesses. Create a professional business profile with affiliate product links, social/contact details, and scannable QR codes in under 5 minutes.

## 🚀 Features

### Core Features
- **Quick Profile Creation**: Set up your business profile in under 5 minutes
- **Mobile-First Design**: Optimized for all devices with touch-friendly interface
- **QR Code Generation**: Generate scannable QR codes for easy sharing
- **Affiliate Product Links**: Add and manage your affiliate products
- **Social Media Integration**: Connect all your social media accounts
- **Contact Management**: WhatsApp, Telegram, Email integration
- **Professional Templates**: Clean, modern design that builds trust

### Technical Features
- **Next.js 14** with App Router
- **TypeScript** for type safety
- **Tailwind CSS** for styling
- **ShadCN UI** components
- **Supabase** for authentication and database
- **Razorpay** for Indian payment processing
- **QR Code Generation** with qrcode.react
- **Toast Notifications** for user feedback
- **Responsive Design** for all screen sizes

## 🛠️ Tech Stack

- **Frontend**: Next.js 14, TypeScript, Tailwind CSS, ShadCN UI
- **Backend**: Supabase (Auth + Database)
- **Payment**: Razorpay
- **QR Codes**: qrcode.react
- **Deployment**: Vercel-ready

## 📋 Prerequisites

Before you begin, ensure you have the following installed:
- Node.js 18+ 
- npm or yarn
- Supabase account
- Razorpay account

## 🚀 Quick Start

### 1. Clone the Repository

```bash
git clone <repository-url>
cd business-profile-builder
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Environment Setup

Create a `.env.local` file in the root directory:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url_here
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key_here
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key_here

# Razorpay Configuration
NEXT_PUBLIC_RAZORPAY_KEY_ID=your_razorpay_key_id_here
RAZORPAY_KEY_SECRET=your_razorpay_key_secret_here

# App Configuration
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 4. Supabase Setup

1. Create a new Supabase project
2. Set up the following tables:

#### Profiles Table
```sql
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
```

#### Affiliate Products Table
```sql
CREATE TABLE affiliate_products (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  image TEXT,
  redirect_url TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

#### Payments Table
```sql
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
```

3. Set up Row Level Security (RLS):
```sql
-- Enable RLS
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

-- Public read access for profile pages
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
```

4. Set up Storage:
   - Create a `profile-images` bucket for profile photos
   - Set up storage policies for authenticated users

### 5. Razorpay Setup

1. Create a Razorpay account
2. Get your API keys from the dashboard
3. Add the keys to your environment variables

### 6. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the application.

## 📱 Usage

### For Users

1. **Sign Up/Login**: Create an account or sign in
2. **Create Profile**: Fill out your business information
3. **Add Products**: Include your affiliate product links
4. **Payment**: Choose a subscription plan
5. **Share**: Get your QR code and start sharing

### Profile Page Structure

Each user gets a public profile at `yourdomain.com/username` with:
- Profile image and name
- Business description
- Contact buttons (WhatsApp, Telegram, Email)
- Social media links
- Affiliate product cards
- Downloadable QR code

## 🎨 Customization

### Styling
- Modify `src/app/globals.css` for global styles
- Update Tailwind config in `tailwind.config.ts`
- Customize ShadCN components in `src/components/ui/`

### Components
- All components are in `src/components/`
- UI components in `src/components/ui/`
- Page-specific components in their respective directories

## 🚀 Deployment

### Vercel Deployment

1. Push your code to GitHub
2. Connect your repository to Vercel
3. Add environment variables in Vercel dashboard
4. Deploy

### Environment Variables for Production

Make sure to update `NEXT_PUBLIC_APP_URL` to your production domain.

## 📊 Pricing

- **Monthly Plan**: ₹300/month
- **Yearly Plan**: ₹1500/year (2 months free)

## 🔧 API Routes

- `POST /api/create-payment`: Create Razorpay payment order
- `POST /api/verify-payment`: Verify payment and update profile

## 🛡️ Security

- Row Level Security (RLS) in Supabase
- Payment signature verification
- Input validation with Zod
- TypeScript for type safety

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support, email support@businessprofilebuilder.com or create an issue in the repository.

## 🗺️ Roadmap

- [ ] Analytics dashboard
- [ ] Custom themes
- [ ] Bulk product import
- [ ] Email marketing integration
- [ ] Advanced QR code customization
- [ ] Multi-language support
- [ ] API for third-party integrations

---

Built with ❤️ for Indian entrepreneurs
