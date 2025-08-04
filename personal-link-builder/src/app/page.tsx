"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ThemeToggle } from "@/components/theme-toggle"
import { useAuth } from "@/hooks/useAuth"
import { AuthProvider } from "@/hooks/useAuth"
import { useRouter } from "next/navigation"
import { 
  Smartphone, 
  QrCode, 
  IndianRupee, 
  Zap, 
  Users, 
  Star,
  ArrowRight,
  CheckCircle
} from "lucide-react"

function HomePage() {
  const { user } = useAuth()
  const router = useRouter()

  const handleGetStarted = () => {
    if (user) {
      router.push('/dashboard')
    } else {
      router.push('/auth/login')
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      {/* Header */}
      <header className="container mx-auto px-4 py-6 flex justify-between items-center">
        <div className="flex items-center space-x-2">
          <QrCode className="h-8 w-8 text-blue-600" />
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">LinkBuilder</h1>
        </div>
        <div className="flex items-center space-x-4">
          <ThemeToggle />
          {user ? (
            <Button onClick={() => router.push('/dashboard')}>
              Dashboard
            </Button>
          ) : (
            <Button variant="outline" onClick={() => router.push('/auth/login')}>
              Sign In
            </Button>
          )}
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-20 text-center">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-5xl md:text-6xl font-bold text-gray-900 dark:text-white mb-6">
            Create Your Business Profile in 
            <span className="text-blue-600 dark:text-blue-400"> 5 Minutes</span>
          </h2>
          <p className="text-xl text-gray-600 dark:text-gray-300 mb-8 max-w-2xl mx-auto">
            Build a professional one-page website for your business with affiliate links, 
            contact details, and QR code. Perfect for Indian freelancers and small businesses.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-12">
            <Button size="lg" onClick={handleGetStarted} className="text-lg px-8 py-3">
              Create My Page <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
            <Button variant="outline" size="lg" className="text-lg px-8 py-3">
              View Demo
            </Button>
          </div>
          
          {/* Trust Indicators */}
          <div className="flex flex-wrap justify-center items-center gap-8 text-sm text-gray-500 dark:text-gray-400">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-green-500" />
              <span>No coding required</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-green-500" />
              <span>Mobile optimized</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-green-500" />
              <span>QR code included</span>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-4 py-20">
        <div className="text-center mb-16">
          <h3 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
            Everything You Need to Showcase Your Business
          </h3>
          <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
            Our platform is designed specifically for Indian entrepreneurs who want 
            a quick, professional online presence.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          <Card className="text-center p-6 hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="mx-auto w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center mb-4">
                <Smartphone className="h-6 w-6 text-blue-600 dark:text-blue-400" />
              </div>
              <CardTitle>Mobile-First Design</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Your page looks perfect on all devices. Optimized for mobile users 
                with large touch targets and fast loading.
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="text-center p-6 hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="mx-auto w-12 h-12 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center mb-4">
                <QrCode className="h-6 w-6 text-green-600 dark:text-green-400" />
              </div>
              <CardTitle>QR Code Generator</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Get a downloadable QR code that links directly to your page. 
                Perfect for business cards and offline marketing.
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="text-center p-6 hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="mx-auto w-12 h-12 bg-purple-100 dark:bg-purple-900 rounded-full flex items-center justify-center mb-4">
                <IndianRupee className="h-6 w-6 text-purple-600 dark:text-purple-400" />
              </div>
              <CardTitle>Affordable Pricing</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Starting at just ₹300/month or ₹1500/year. Built for Indian 
                businesses with Razorpay integration.
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="text-center p-6 hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="mx-auto w-12 h-12 bg-yellow-100 dark:bg-yellow-900 rounded-full flex items-center justify-center mb-4">
                <Zap className="h-6 w-6 text-yellow-600 dark:text-yellow-400" />
              </div>
              <CardTitle>Quick Setup</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Create your professional page in under 5 minutes. No technical 
                knowledge required - just fill out the form.
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="text-center p-6 hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="mx-auto w-12 h-12 bg-red-100 dark:bg-red-900 rounded-full flex items-center justify-center mb-4">
                <Users className="h-6 w-6 text-red-600 dark:text-red-400" />
              </div>
              <CardTitle>Social Integration</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Connect all your social profiles and contact methods in one place. 
                WhatsApp, Instagram, LinkedIn, and more.
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="text-center p-6 hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="mx-auto w-12 h-12 bg-orange-100 dark:bg-orange-900 rounded-full flex items-center justify-center mb-4">
                <Star className="h-6 w-6 text-orange-600 dark:text-orange-400" />
              </div>
              <CardTitle>Affiliate Products</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Showcase your affiliate products with clickable cards. 
                Turn your page into a revenue-generating tool.
              </CardDescription>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="container mx-auto px-4 py-20 bg-gray-50 dark:bg-gray-800/50 rounded-3xl my-20">
        <div className="text-center mb-16">
          <h3 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
            Simple, Transparent Pricing
          </h3>
          <p className="text-lg text-gray-600 dark:text-gray-300">
            Choose the plan that works for your business
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          <Card className="p-8 hover:shadow-lg transition-shadow">
            <CardHeader className="text-center">
              <CardTitle className="text-2xl">Monthly Plan</CardTitle>
              <div className="text-4xl font-bold text-blue-600 dark:text-blue-400 my-4">
                ₹300<span className="text-lg text-gray-500">/month</span>
              </div>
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
                <span>Mobile optimized</span>
              </div>
              <Button className="w-full mt-6" onClick={handleGetStarted}>
                Get Started
              </Button>
            </CardContent>
          </Card>

          <Card className="p-8 border-2 border-blue-500 hover:shadow-lg transition-shadow relative">
            <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
              <span className="bg-blue-500 text-white px-4 py-1 rounded-full text-sm font-medium">
                Best Value
              </span>
            </div>
            <CardHeader className="text-center">
              <CardTitle className="text-2xl">Yearly Plan</CardTitle>
              <div className="text-4xl font-bold text-blue-600 dark:text-blue-400 my-4">
                ₹1,500<span className="text-lg text-gray-500">/year</span>
              </div>
              <p className="text-green-600 font-medium">Save ₹2,100!</p>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                <CheckCircle className="h-5 w-5 text-green-500" />
                <span>Everything in Monthly</span>
              </div>
              <div className="flex items-center gap-3">
                <CheckCircle className="h-5 w-5 text-green-500" />
                <span>Priority support</span>
              </div>
              <div className="flex items-center gap-3">
                <CheckCircle className="h-5 w-5 text-green-500" />
                <span>Custom domain option</span>
              </div>
              <div className="flex items-center gap-3">
                <CheckCircle className="h-5 w-5 text-green-500" />
                <span>Analytics dashboard</span>
              </div>
              <Button className="w-full mt-6" onClick={handleGetStarted}>
                Get Started
              </Button>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-4 py-20 text-center">
        <div className="max-w-3xl mx-auto">
          <h3 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-6">
            Ready to Build Your Professional Presence?
          </h3>
          <p className="text-lg text-gray-600 dark:text-gray-300 mb-8">
            Join thousands of Indian entrepreneurs who have already created their 
            professional online presence with LinkBuilder.
          </p>
          <Button size="lg" onClick={handleGetStarted} className="text-lg px-12 py-4">
            Create My Page Now <ArrowRight className="ml-2 h-5 w-5" />
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 dark:bg-gray-950 text-white py-12">
        <div className="container mx-auto px-4 text-center">
          <div className="flex items-center justify-center space-x-2 mb-4">
            <QrCode className="h-6 w-6" />
            <span className="text-xl font-bold">LinkBuilder</span>
          </div>
          <p className="text-gray-400 mb-4">
            Build your professional online presence in minutes
          </p>
          <p className="text-sm text-gray-500">
            © 2024 LinkBuilder. Made with ❤️ for Indian businesses.
          </p>
        </div>
      </footer>
    </div>
  )
}

export default function Page() {
  return (
    <AuthProvider>
      <HomePage />
    </AuthProvider>
  )
}
