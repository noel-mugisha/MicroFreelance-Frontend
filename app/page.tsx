"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/hooks/use-auth"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ArrowRight, Users, Briefcase, Shield, Zap } from "lucide-react"

export default function HomePage() {
  const { isAuthenticated, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading && isAuthenticated) {
      router.push("/dashboard")
    }
  }, [isAuthenticated, loading, router])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (isAuthenticated) {
    return null
  }

  return (
    <div className="min-h-screen bg-background text-foreground animate-in fade-in-25">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur-sm">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 flex h-16 items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="h-8 w-8 bg-primary rounded-lg flex items-center justify-center">
              <Briefcase className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold tracking-tight">FreelanceHub</span>
          </div>
          <Button onClick={() => router.push("/auth")}>
            Sign In
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </div>
      </header>

      <main>
        {/* Hero Section */}
        <section className="relative container mx-auto px-4 sm:px-6 lg:px-8 py-24 md:py-32 text-center">
           <div className="absolute inset-0 top-16 -z-10 h-96 w-full [mask-image:radial-gradient(ellipse_at_center,transparent_0%,black_100%)]">
             <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-secondary/5 to-transparent"></div>
           </div>
          <Badge variant="secondary" className="mb-6 animate-in fade-in-0 slide-in-from-top-8 duration-500">
            🚀 Launch Your Freelance Career
          </Badge>
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tighter mb-6 text-balance bg-clip-text text-transparent bg-gradient-to-b from-foreground to-foreground/70 animate-in fade-in-0 slide-in-from-top-12 duration-700">
            Connect. Create. <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary">Collaborate.</span>
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground mb-10 max-w-3xl mx-auto text-pretty animate-in fade-in-0 slide-in-from-top-16 duration-900">
            The modern freelance marketplace where talented professionals meet ambitious projects. Build your career or
            find the perfect freelancer for your next big idea.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center animate-in fade-in-0 slide-in-from-top-20 duration-1000">
            <Button size="lg" onClick={() => router.push("/auth")} className="text-lg px-8 py-6 shadow-lg shadow-primary/20 hover:shadow-primary/30 transition-shadow">
              Get Started Free
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
            <Button size="lg" variant="outline" className="text-lg px-8 py-6 bg-background/50 backdrop-blur-sm">
              Learn More
            </Button>
          </div>
        </section>

        {/* Features Section */}
        <section className="container mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">Why Choose FreelanceHub?</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Everything you need to succeed in the freelance economy
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { icon: Users, title: "Verified Professionals", text: "Connect with pre-screened, skilled freelancers across all industries.", color: "primary" },
              { icon: Shield, title: "Secure Payments", text: "Protected transactions with milestone-based payments and escrow.", color: "secondary" },
              { icon: Briefcase, title: "Project Management", text: "Built-in tools for tracking progress, milestones, and communication.", color: "blue" },
              { icon: Zap, title: "Fast Matching", text: "AI-powered matching to find the perfect fit for your project.", color: "yellow" }
            ].map((feature, i) => (
              <Card key={i} className="text-center p-6 border-0 bg-gradient-to-br from-card to-muted/50 shadow-lg hover:shadow-xl transition-shadow duration-300 animate-in fade-in-0 slide-in-from-bottom-10" style={{animationDelay: `${i*150}ms`, animationFillMode: 'backwards'}}>
                <CardContent className="pt-6">
                  <div className={`relative h-12 w-12 rounded-xl flex items-center justify-center mx-auto mb-6 bg-${feature.color}-500/10`}>
                    <div className={`absolute inset-0 blur-md rounded-xl bg-${feature.color}-500/20`}></div>
                    <feature.icon className={`h-6 w-6 text-${feature.color}-500`} />
                  </div>
                  <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    {feature.text}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-primary via-blue-500 to-secondary p-12 shadow-2xl shadow-primary/20">
                    <div className="absolute inset-0 bg-[url(/grid.svg)] bg-center [mask-image:linear-gradient(180deg,white,rgba(255,255,255,0))]"></div>
                    <div className="relative text-center text-primary-foreground">
                        <h2 className="text-3xl md:text-4xl font-bold mb-4">Ready to Get Started?</h2>
                        <p className="text-xl mb-8 opacity-90 max-w-2xl mx-auto">Join thousands of professionals already building their future on FreelanceHub.</p>
                        <Button size="lg" variant="secondary" onClick={() => router.push("/auth")} className="text-lg px-8 py-6 scale-100 hover:scale-105 active:scale-95 transition-transform">
                            Create Your Account <ArrowRight className="ml-2 h-5 w-5" />
                        </Button>
                    </div>
                </div>
            </div>
        </section>

        {/* Footer */}
        <footer className="border-t py-12">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center text-muted-foreground">
            <p>&copy; {new Date().getFullYear()} FreelanceHub. All rights reserved.</p>
          </div>
        </footer>
      </main>
    </div>
  )
}