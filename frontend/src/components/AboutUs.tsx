import { Card, CardContent } from './ui/card';
import { Button } from './ui/button';
import { Target, Heart, Award, Users } from 'lucide-react';

export function AboutUs() {
  return (
    <div className="container mx-auto px-4 py-12 animate-fade-in">
      {/* Hero Section */}
      <div className="text-center mb-16">
        <h1 className="mb-6 text-gradient">About PrintCraft Studio</h1>
        <p className="text-muted-foreground text-lg max-w-3xl mx-auto leading-relaxed">
          We are a passionate team dedicated to bringing your creative visions to life through 
          high-quality printing services and beautifully handcrafted crochet products.
        </p>
      </div>

      {/* Story Section */}
      <div className="mb-16">
        <Card className="card-elevated border-0">
          <CardContent className="p-8 md:p-12">
            <h2 className="mb-6">Our Story</h2>
            <div className="space-y-4 text-muted-foreground leading-relaxed">
              <p>
                Founded in 2020, PrintCraft Studio began as a small home-based business with a simple mission: 
                to provide high-quality printing services combined with the warmth and uniqueness of handmade crochet items.
              </p>
              <p>
                What started as a passion project has grown into a thriving business serving satisfied 
                customers in Bataan and beyond. Based in Pantingan, Pilar, we've invested in state-of-the-art printing 
                equipment while maintaining the personal touch that makes each crochet piece special.
              </p>
              <p>
                Today, we're proud to offer a comprehensive range of services including custom printing for business cards, 
                flyers, tarpaulins, stickers, and apparel, alongside our collection of handmade crochet accessories, 
                toys, and decorative items. We're open daily from 8:00 AM to 5:00 PM to serve you.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Values Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
        <Card className="card-elevated border-0 text-center">
          <CardContent className="p-6">
            <div className="bg-primary/10 rounded-full size-16 mx-auto mb-4 flex items-center justify-center">
              <Target className="size-8 text-primary" />
            </div>
            <h3 className="mb-2">Our Mission</h3>
            <p className="text-sm text-muted-foreground">
              To deliver exceptional quality and personalized service in every project we undertake
            </p>
          </CardContent>
        </Card>

        <Card className="card-elevated border-0 text-center">
          <CardContent className="p-6">
            <div className="bg-secondary/10 rounded-full size-16 mx-auto mb-4 flex items-center justify-center">
              <Heart className="size-8 text-secondary" />
            </div>
            <h3 className="mb-2">Our Passion</h3>
            <p className="text-sm text-muted-foreground">
              We love what we do and it shows in the care we put into every print and stitch
            </p>
          </CardContent>
        </Card>

        <Card className="card-elevated border-0 text-center">
          <CardContent className="p-6">
            <div className="bg-accent/10 rounded-full size-16 mx-auto mb-4 flex items-center justify-center">
              <Award className="size-8 text-accent" />
            </div>
            <h3 className="mb-2">Our Quality</h3>
            <p className="text-sm text-muted-foreground">
              Premium materials and attention to detail ensure products that exceed expectations
            </p>
          </CardContent>
        </Card>

        <Card className="card-elevated border-0 text-center">
          <CardContent className="p-6">
            <div className="bg-orange-500/10 rounded-full size-16 mx-auto mb-4 flex items-center justify-center">
              <Users className="size-8 text-orange-500" />
            </div>
            <h3 className="mb-2">Our Community</h3>
            <p className="text-sm text-muted-foreground">
              Building lasting relationships with our customers and supporting local artisans
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Why Choose Us */}
      <div className="bg-gradient-to-br from-primary/5 via-secondary/5 to-accent/5 rounded-2xl p-8 md:p-12">
        <h2 className="mb-8 text-center">Why Choose PrintCraft Studio?</h2>
        <div className="grid md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div className="flex gap-3">
              <div className="bg-primary/10 rounded-full size-8 flex items-center justify-center flex-shrink-0 mt-1">
                <span className="text-primary">✓</span>
              </div>
              <div>
                <h4 className="mb-1">Fast Turnaround</h4>
                <p className="text-sm text-muted-foreground">
                  Most orders ready within 24-48 hours without compromising quality
                </p>
              </div>
            </div>
            <div className="flex gap-3">
              <div className="bg-primary/10 rounded-full size-8 flex items-center justify-center flex-shrink-0 mt-1">
                <span className="text-primary">✓</span>
              </div>
              <div>
                <h4 className="mb-1">Competitive Pricing</h4>
                <p className="text-sm text-muted-foreground">
                  Quality products at prices that won't break the bank
                </p>
              </div>
            </div>
            <div className="flex gap-3">
              <div className="bg-primary/10 rounded-full size-8 flex items-center justify-center flex-shrink-0 mt-1">
                <span className="text-primary">✓</span>
              </div>
              <div>
                <h4 className="mb-1">Custom Designs</h4>
                <p className="text-sm text-muted-foreground">
                  AI-powered design tools or bring your own - we handle it all
                </p>
              </div>
            </div>
          </div>
          <div className="space-y-4">
            <div className="flex gap-3">
              <div className="bg-primary/10 rounded-full size-8 flex items-center justify-center flex-shrink-0 mt-1">
                <span className="text-primary">✓</span>
              </div>
              <div>
                <h4 className="mb-1">Handmade with Love</h4>
                <p className="text-sm text-muted-foreground">
                  Every crochet item is crafted with care by skilled artisans
                </p>
              </div>
            </div>
            <div className="flex gap-3">
              <div className="bg-primary/10 rounded-full size-8 flex items-center justify-center flex-shrink-0 mt-1">
                <span className="text-primary">✓</span>
              </div>
              <div>
                <h4 className="mb-1">Eco-Friendly Options</h4>
                <p className="text-sm text-muted-foreground">
                  Sustainable materials available for environmentally conscious customers
                </p>
              </div>
            </div>
            <div className="flex gap-3">
              <div className="bg-primary/10 rounded-full size-8 flex items-center justify-center flex-shrink-0 mt-1">
                <span className="text-primary">✓</span>
              </div>
              <div>
                <h4 className="mb-1">Excellent Support</h4>
                <p className="text-sm text-muted-foreground">
                  Our team is always ready to help with your questions and concerns
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Call to Action */}
      <div className="text-center mt-16">
        <div className="bg-gradient-to-br from-primary/10 via-secondary/10 to-accent/10 rounded-2xl p-8 md:p-12">
          <h2 className="mb-4">Ready to Start Your Project?</h2>
          <p className="text-muted-foreground mb-8 max-w-2xl mx-auto">
            Join hundreds of satisfied customers who trust PrintCraft Studio for their printing and crochet needs
          </p>
          <div className="flex gap-4 justify-center flex-wrap">
            <Button size="lg" className="gradient-bg-primary border-0 shadow-lg hover:shadow-xl smooth-transition">
              Browse Products
            </Button>
            <Button size="lg" variant="outline" className="hover:border-primary smooth-transition">
              Contact Us
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
