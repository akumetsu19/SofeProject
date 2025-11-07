import { Card, CardContent } from './ui/card';
import { Star } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';

const testimonials = [
  {
    id: 1,
    name: 'Maria Santos',
    role: 'Small Business Owner',
    image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&q=80',
    rating: 5,
    text: 'PrintCraft Studio has been amazing! The quality of my business cards and flyers exceeded my expectations. The AI design tool made it so easy to create professional designs.',
  },
  {
    id: 2,
    name: 'John Reyes',
    role: 'Event Organizer',
    image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&q=80',
    rating: 5,
    text: 'I needed 100 custom t-shirts for our company event, and they delivered on time with perfect quality. Their customer service was exceptional throughout the entire process.',
  },
  {
    id: 3,
    name: 'Sarah Chen',
    role: 'Boutique Owner',
    image: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&q=80',
    rating: 5,
    text: 'The handmade crochet items are absolutely beautiful! I stock several pieces in my boutique and customers love them. The craftsmanship is impeccable.',
  },
  {
    id: 4,
    name: 'Miguel Torres',
    role: 'Marketing Manager',
    image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&q=80',
    rating: 5,
    text: 'Fast turnaround, competitive pricing, and excellent quality. PrintCraft Studio is now our go-to for all marketing materials. Highly recommended!',
  },
  {
    id: 5,
    name: 'Ana Garcia',
    role: 'Content Creator',
    image: 'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=150&q=80',
    rating: 5,
    text: 'The sticker quality is amazing! Perfect colors, great adhesive, and they look professional. I use them for my merchandise and my followers love them.',
  },
  {
    id: 6,
    name: 'Robert Lee',
    role: 'Restaurant Owner',
    image: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&q=80',
    rating: 5,
    text: 'Printed our restaurant menu and signage here. The tarpaulin is weather-resistant and looks great even after months outside. Very satisfied with the service!',
  },
];

export function Testimonials() {
  return (
    <>
      <div className="text-center mb-12">
        <h2 className="mb-4 text-gradient">What Our Customers Say</h2>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          Don't just take our word for it - hear from our satisfied customers about their experience with PrintCraft Studio
        </p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {testimonials.map((testimonial, index) => (
          <Card
            key={testimonial.id}
            className="card-elevated border-0 group"
            style={{
              animationDelay: `${index * 0.1}s`,
            }}
          >
            <CardContent className="p-6">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-16 h-16 rounded-full overflow-hidden bg-muted flex-shrink-0">
                  <ImageWithFallback
                    src={testimonial.image}
                    alt={testimonial.name}
                    className="size-full object-cover"
                  />
                </div>
                <div className="flex-1">
                  <h4 className="mb-1">{testimonial.name}</h4>
                  <p className="text-sm text-muted-foreground">{testimonial.role}</p>
                </div>
              </div>

              <div className="flex gap-1 mb-3">
                {Array.from({ length: testimonial.rating }).map((_, i) => (
                  <Star key={i} className="size-4 fill-orange-400 text-orange-400" />
                ))}
              </div>

              <p className="text-muted-foreground leading-relaxed">
                "{testimonial.text}"
              </p>
            </CardContent>
          </Card>
        ))}
      </div>
    </>
  );
}
