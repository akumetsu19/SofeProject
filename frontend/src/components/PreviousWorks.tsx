import { useState } from 'react';
import { Card, CardContent } from './ui/card';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { PreviousWorksModal } from './PreviousWorksModal';

interface Work {
  id: string;
  title: string;
  category: string;
  image: string;
  description: string;
  date?: string;
  client?: string;
  tags?: string[];
}

const previousWorks: Work[] = [
  {
    id: '1',
    title: 'Corporate Business Cards',
    category: 'Printing',
    image: 'https://images.unsplash.com/photo-1589939705384-5185137a7f0f?w=500&q=80',
    description: 'Premium quality business cards with matte finish for a local startup company. Features minimalist design with embossed logo.',
    date: 'October 2024',
    client: 'Tech Startup Inc.',
    tags: ['business', 'printing', 'professional'],
  },
  {
    id: '2',
    title: 'Custom T-Shirt Design',
    category: 'Apparel',
    image: 'images/custom_shirts(2).jpg',
    description: 'Vibrant custom t-shirt designs for a local school event. High-quality DTG printing on premium cotton fabric.',
    date: 'September 2024',
    client: 'Pilar High School',
    tags: ['apparel', 'custom', 'printing'],
  },
  {
    id: '3',
    title: 'Handmade Crochet Flower',
    category: 'Bouquets',
    image: 'images/custom_flowers.jpg',
    description: 'Beautiful handmade crochet flower that lasts forever. Perfect for anniversaries and special occasions.',
    date: 'October 2024',
    client: 'Private Client',
    tags: ['handmade', 'crochet', 'gift'],
  },
  {
    id: '4',
    title: 'Event Tarpaulin Banner',
    category: 'Printing',
    image: '/images/custom_tarp(2).jpg',
    description: 'Weather-resistant tarpaulin banner for outdoor community event. Full-color printing with reinforced edges.',
    date: 'August 2024',
    client: 'Barangay Pantingan',
    tags: ['printing', 'outdoor', 'event'],
  },
  {
    id: '5',
    title: 'Die-Cut Stickers',
    category: 'Printing',
    image: 'https://images.unsplash.com/photo-1611532736597-de2d4265fba3?w=500&q=80',
    description: 'Custom die-cut vinyl stickers for a local cafe. Waterproof and durable for both indoor and outdoor use.',
    date: 'September 2024',
    client: 'Cafe Luna',
    tags: ['printing', 'custom', 'stickers'],
  },
  {
    id: '6',
    title: 'Promotional Flyers',
    category: 'Printing',
    image: 'https://images.unsplash.com/photo-1586281380349-632531db7ed4?w=500&q=80',
    description: 'Eye-catching promotional flyers for new business launch. Printed on premium cardstock with glossy finish.',
    date: 'October 2024',
    client: 'Beauty Salon',
    tags: ['printing', 'marketing', 'business'],
  },
  {
    id: '7',
    title: 'Crochet Plushies',
    category: 'Crochet',
    image: '/images/custom_plushies.jpg',
    description: 'Adorable handmade crochet plushies custom-designed for birthday gifts. Made with soft, high-quality yarn.',
    date: 'September 2024',
    client: 'Private Client',
    tags: ['handmade', 'crochet', 'gift'],
  },
  {
    id: '8',
    title: 'Custom Mug Printing',
    category: 'Printing',
    image: '/images/custom_mugs(2).jpg',
    description: 'Personalized ceramic mugs with photo printing. Perfect for corporate gifts and special occasions.',
    date: 'October 2024',
    client: 'Corporate Order',
    tags: ['printing', 'custom', 'gift'],
  },
  {
    id: '9',
    title: 'Wedding Invitations',
    category: 'Printing',
    image: 'images/custom_wed_inv.jpg',
    description: 'Elegant wedding invitations with gold foil accents. Printed on premium pearl cardstock.',
    date: 'August 2024',
    client: 'Private Client',
    tags: ['printing', 'wedding', 'special'],
  },
  {
    id: '10',
    title: 'Custom Aesthetic Planner',
    category: 'Planners',
    image: 'https://images.unsplash.com/photo-1654954232932-5a442a94cf39?w=500&q=80',
    description: 'Personalized aesthetic planner with custom cover design. Perfect for students and professionals.',
    date: 'September 2024',
    client: 'Student Batch Order',
    tags: ['planner', 'custom', 'aesthetic'],
  },
  {
    id: '11',
    title: 'Personalized Lanyards',
    category: 'Lanyards',
    image: '/images/custom_lanyard.jpg',
    description: 'Custom printed lanyards for company ID badges. Durable polyester material with safety breakaway.',
    date: 'October 2024',
    client: 'Local Company',
    tags: ['lanyard', 'custom', 'printing'],
  },
];

export function PreviousWorks() {
  const [selectedWork, setSelectedWork] = useState<Work | null>(null);

  return (
    <div className="container mx-auto px-4 py-12 animate-fade-in">
      <div className="text-center mb-12">
        <h2 className="mb-4 text-gradient">Our Previous Works</h2>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          Check out some of our recent projects and see the quality we deliver to our customers
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {previousWorks.map((work, index) => (
          <Card
            key={work.id}
            className="overflow-hidden card-elevated border-0 group cursor-pointer"
            style={{
              animationDelay: `${index * 0.1}s`,
            }}
            onClick={() => setSelectedWork(work)}
          >
            <div className="aspect-[4/3] overflow-hidden bg-muted relative">
              <ImageWithFallback
                src={work.image}
                alt={work.title}
                className="size-full object-cover group-hover:scale-110 smooth-transition"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent opacity-0 group-hover:opacity-100 smooth-transition" />
              <div className="absolute bottom-0 left-0 right-0 p-4 text-white transform translate-y-full group-hover:translate-y-0 smooth-transition">
                <h3 className="text-white mb-1">{work.title}</h3>
                <p className="text-sm text-white/80">{work.category}</p>
              </div>
            </div>
            <CardContent className="p-4">
              <h4 className="group-hover:text-primary smooth-transition">{work.title}</h4>
              <p className="text-sm text-muted-foreground">{work.category}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Detail Modal - Large Popup */}
      <PreviousWorksModal
        work={selectedWork}
        open={!!selectedWork}
        onClose={() => setSelectedWork(null)}
      />

      <div className="text-center mt-12">
        <p className="text-muted-foreground mb-6">
          Want to see more? Follow us on social media for daily updates!
        </p>
      </div>

      {/* Stats Section */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-16">
        <Card className="card-elevated border-0 text-center">
          <CardContent className="p-6">
            <div className="text-3xl text-primary mb-2">500+</div>
            <p className="text-sm text-muted-foreground">Projects Completed</p>
          </CardContent>
        </Card>
        <Card className="card-elevated border-0 text-center">
          <CardContent className="p-6">
            <div className="text-3xl text-secondary mb-2">300+</div>
            <p className="text-sm text-muted-foreground">Happy Customers</p>
          </CardContent>
        </Card>
        <Card className="card-elevated border-0 text-center">
          <CardContent className="p-6">
            <div className="text-3xl text-accent mb-2">4.9★</div>
            <p className="text-sm text-muted-foreground">Average Rating</p>
          </CardContent>
        </Card>
        <Card className="card-elevated border-0 text-center">
          <CardContent className="p-6">
            <div className="text-3xl text-orange-500 mb-2">24h</div>
            <p className="text-sm text-muted-foreground">Average Turnaround</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
