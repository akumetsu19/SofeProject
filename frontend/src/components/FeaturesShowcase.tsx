import { Card, CardContent } from './ui/card';
import { Zap, Shield, Headphones, Truck, Palette, Clock } from 'lucide-react';

const features = [
  {
    icon: Zap,
    title: 'Fast Turnaround',
    description: '24-48 hour production time for most orders with express options available',
    color: 'text-yellow-500',
    bgColor: 'bg-yellow-500/10',
  },
  {
    icon: Shield,
    title: 'Quality Guaranteed',
    description: 'Premium materials and professional printing ensure lasting results',
    color: 'text-blue-500',
    bgColor: 'bg-blue-500/10',
  },
  {
    icon: Headphones,
    title: '24/7 Support',
    description: 'Our team is always ready to help with your questions and concerns',
    color: 'text-green-500',
    bgColor: 'bg-green-500/10',
  },
  {
    icon: Truck,
    title: 'Convenient Pickup',
    description: 'Easy in-store pickup with ample parking and flexible hours',
    color: 'text-purple-500',
    bgColor: 'bg-purple-500/10',
  },
  {
    icon: Palette,
    title: 'Custom Designs',
    description: 'AI-powered tools and professional design assistance available',
    color: 'text-pink-500',
    bgColor: 'bg-pink-500/10',
  },
  {
    icon: Clock,
    title: 'No Minimums',
    description: 'Order as few or as many as you need - we accommodate all quantities',
    color: 'text-orange-500',
    bgColor: 'bg-orange-500/10',
  },
];

export function FeaturesShowcase() {
  return (
    <div className="container mx-auto px-4 py-16 animate-fade-in">
      <div className="text-center mb-12">
        <h2 className="mb-4 text-gradient">Why Customers Love Us</h2>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          We're committed to providing the best printing and crochet services with features that make your experience seamless
        </p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {features.map((feature, index) => {
          const Icon = feature.icon;
          return (
            <Card
              key={index}
              className="card-elevated border-0 group overflow-hidden"
              style={{
                animationDelay: `${index * 0.1}s`,
              }}
            >
              <CardContent className="p-6 relative">
                <div className={`${feature.bgColor} rounded-full size-14 flex items-center justify-center mb-4 group-hover:scale-110 smooth-transition`}>
                  <Icon className={`size-7 ${feature.color}`} />
                </div>
                <h3 className="mb-2 group-hover:text-primary smooth-transition">{feature.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {feature.description}
                </p>
                <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-primary/5 to-transparent rounded-full -mr-16 -mt-16 opacity-0 group-hover:opacity-100 smooth-transition" />
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
