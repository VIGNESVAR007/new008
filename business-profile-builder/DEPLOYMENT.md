# Deployment Guide

This guide will help you deploy the Business Profile Builder application to production.

## 🚀 Vercel Deployment (Recommended)

### Prerequisites
- GitHub account
- Vercel account
- Supabase project
- Razorpay account

### Step 1: Prepare Your Repository

1. Push your code to GitHub:
```bash
git add .
git commit -m "Initial commit"
git push origin main
```

### Step 2: Deploy to Vercel

1. Go to [Vercel](https://vercel.com) and sign in
2. Click "New Project"
3. Import your GitHub repository
4. Configure the project:
   - **Framework Preset**: Next.js
   - **Root Directory**: `./` (default)
   - **Build Command**: `npm run build` (default)
   - **Output Directory**: `.next` (default)
   - **Install Command**: `npm install` (default)

### Step 3: Configure Environment Variables

In your Vercel project dashboard, go to Settings → Environment Variables and add:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url_here
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key_here
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key_here

# Razorpay Configuration
NEXT_PUBLIC_RAZORPAY_KEY_ID=your_razorpay_key_id_here
RAZORPAY_KEY_SECRET=your_razorpay_key_secret_here

# App Configuration
NEXT_PUBLIC_APP_URL=https://your-domain.vercel.app
```

### Step 4: Deploy

1. Click "Deploy"
2. Wait for the build to complete
3. Your app will be live at `https://your-project.vercel.app`

## 🗄️ Supabase Production Setup

### Step 1: Create Production Project

1. Go to [Supabase](https://supabase.com)
2. Create a new project for production
3. Note down your project URL and API keys

### Step 2: Set Up Database

1. Go to your Supabase dashboard
2. Navigate to SQL Editor
3. Run the SQL commands from `supabase-setup.sql`

### Step 3: Configure Authentication

1. Go to Authentication → Settings
2. Add your production domain to "Site URL"
3. Configure email templates if needed

### Step 4: Set Up Storage

1. Go to Storage
2. Create a new bucket called `profile-images`
3. Set up storage policies:

```sql
-- Allow authenticated users to upload images
CREATE POLICY "Users can upload profile images" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'profile-images' AND 
    auth.role() = 'authenticated'
  );

-- Allow public to view images
CREATE POLICY "Public can view profile images" ON storage.objects
  FOR SELECT USING (bucket_id = 'profile-images');

-- Allow users to update their own images
CREATE POLICY "Users can update their own images" ON storage.objects
  FOR UPDATE USING (
    bucket_id = 'profile-images' AND 
    auth.role() = 'authenticated'
  );
```

## 💳 Razorpay Production Setup

### Step 1: Switch to Production Mode

1. Log in to your Razorpay dashboard
2. Switch from test mode to live mode
3. Get your live API keys

### Step 2: Configure Webhooks (Optional)

1. Go to Settings → Webhooks
2. Add webhook URL: `https://your-domain.vercel.app/api/webhook`
3. Select events: `payment.captured`

### Step 3: Update Environment Variables

Replace test keys with production keys in Vercel environment variables.

## 🔧 Post-Deployment Configuration

### Step 1: Test the Application

1. Visit your deployed application
2. Test user registration and login
3. Test profile creation
4. Test payment flow (use test cards first)
5. Test QR code generation

### Step 2: Configure Custom Domain (Optional)

1. In Vercel dashboard, go to Settings → Domains
2. Add your custom domain
3. Update DNS records as instructed
4. Update `NEXT_PUBLIC_APP_URL` environment variable

### Step 3: Set Up Monitoring

1. Enable Vercel Analytics
2. Set up error monitoring (e.g., Sentry)
3. Configure uptime monitoring

## 🔒 Security Checklist

- [ ] Environment variables are set correctly
- [ ] Supabase RLS policies are active
- [ ] Razorpay webhook signature verification is working
- [ ] HTTPS is enabled
- [ ] CORS is configured properly
- [ ] Rate limiting is in place (if needed)

## 📊 Performance Optimization

### Vercel Optimizations

1. **Image Optimization**: Next.js automatically optimizes images
2. **Caching**: Vercel provides edge caching
3. **CDN**: Global CDN is automatically enabled

### Database Optimizations

1. **Indexes**: Already created in setup SQL
2. **Connection Pooling**: Supabase handles this automatically
3. **Query Optimization**: Use Supabase query builder efficiently

## 🚨 Troubleshooting

### Common Issues

1. **Build Failures**
   - Check environment variables
   - Verify TypeScript errors
   - Check package.json dependencies

2. **Authentication Issues**
   - Verify Supabase URL and keys
   - Check site URL configuration
   - Test with different browsers

3. **Payment Issues**
   - Verify Razorpay keys
   - Check webhook configuration
   - Test with test cards first

4. **Database Issues**
   - Verify RLS policies
   - Check table structure
   - Monitor Supabase logs

### Debug Mode

To enable debug mode, add to environment variables:
```env
NEXT_PUBLIC_DEBUG=true
```

## 📈 Scaling Considerations

### When to Scale

- **Users**: 1000+ active users
- **Traffic**: 10,000+ requests/day
- **Storage**: 100GB+ data

### Scaling Options

1. **Vercel Pro**: Better performance and features
2. **Supabase Pro**: Higher limits and support
3. **Custom Infrastructure**: For very high scale

## 🔄 Continuous Deployment

### GitHub Actions (Optional)

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Vercel
on:
  push:
    branches: [main]
jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Deploy to Vercel
        uses: amondnet/vercel-action@v20
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.ORG_ID }}
          vercel-project-id: ${{ secrets.PROJECT_ID }}
```

## 📞 Support

If you encounter issues during deployment:

1. Check Vercel deployment logs
2. Review Supabase logs
3. Test locally first
4. Contact support with specific error messages

---

Your Business Profile Builder is now ready for production! 🎉