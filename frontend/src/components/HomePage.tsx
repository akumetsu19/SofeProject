import { Button } from './ui/button';
import { Card, CardContent } from './ui/card';
import { Sparkles, Shirt, Palette, Gift, FileText, Megaphone, Image, Heart, BookOpen, KeyRound } from 'lucide-react';
import { ProductCategory } from '../lib/types';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { FeaturesShowcase } from './FeaturesShowcase';
import { MoneyBouquetShowcase } from './MoneyBouquetShowcase';
import { ShirtPricingGuide } from './ShirtPricingGuide';
import { FAQ } from './FAQ';
import { Newsletter } from './Newsletter';
import { Footer } from './Footer';

interface HomePageProps {
  onNavigateToPage?: (page: 'shop-details' | 'about-us') => void;
  onCategorySelect: (category: ProductCategory | 'all') => void;
  onAIWorkspaceClick: () => void;
}

const categories = [
  { id: 'crochet' as ProductCategory, name: 'Crochet', icon: Gift, color: 'from-[#f8d7da] to-[#f5c2c7] dark:from-[#58151c] dark:to-[#6c2329]' },
  { id: 'bouquets' as ProductCategory, name: 'Bouquets', icon: Heart, color: 'from-[#fde2e4] to-[#fad2d3] dark:from-[#5a1f24] dark:to-[#6b252a]' },
  { id: 'planners' as ProductCategory, name: 'Planners', icon: BookOpen, color: 'from-[#d7e3fc] to-[#c3d9f7] dark:from-[#1e2a4a] dark:to-[#233050]' },
  { id: 'lanyards' as ProductCategory, name: 'Lanyards', icon: KeyRound, color: 'from-[#d4edda] to-[#c3e6cb] dark:from-[#1e4620] dark:to-[#245127]' },
  { id: 'shirts' as ProductCategory, name: 'T-Shirts', icon: Shirt, color: 'from-[#e2d9f3] to-[#d4c5e8] dark:from-[#3a2f4a] dark:to-[#463854]' },
  { id: 'business-cards' as ProductCategory, name: 'Business Cards', icon: FileText, color: 'from-[#cfe2ff] to-[#b6d4fe] dark:from-[#1f2e4a] dark:to-[#253650]' },
  { id: 'stickers' as ProductCategory, name: 'Stickers', icon: Palette, color: 'from-[#d1e7dd] to-[#badbcc] dark:from-[#1f4529] dark:to-[#25532f]' },
  { id: 'flyers' as ProductCategory, name: 'Flyers', icon: FileText, color: 'from-[#fff3cd] to-[#ffe69c] dark:from-[#4a3f1e] dark:to-[#574a24]' },
  { id: 'tarpaulins' as ProductCategory, name: 'Tarpaulins', icon: Megaphone, color: 'from-[#ffe5d0] to-[#fed9b7] dark:from-[#4a2f1e] dark:to-[#573724]' },
  { id: 'mugs' as ProductCategory, name: 'Mugs', icon: Image, color: 'from-[#f8d7e6] to-[#efc3d8] dark:from-[#4a1e34] dark:to-[#57243c]' },
];

export function HomePage({ onCategorySelect, onAIWorkspaceClick, onNavigateToPage }: HomePageProps) {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <div className="relative bg-gradient-to-r from-primary/10 via-secondary/10 to-accent/10 py-24 md:py-32 overflow-hidden animate-fade-in">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5 animate-pulse" style={{ animationDuration: '8s' }} />
        <div className="container mx-auto px-6 md:px-8 text-center relative z-10">
          <h1 className="mb-6 text-gradient">Custom Printing & Handmade Crochet</h1>
          <p className="text-muted-foreground mb-10 max-w-2xl mx-auto text-lg">
            Bring your ideas to life with our custom printing services and unique handmade crochet creations.
            Quality products, vibrant designs, and personalized service.
          </p>
          <div className="flex gap-4 justify-center flex-wrap">
            <Button size="lg" onClick={() => onCategorySelect('all')} className="gradient-bg-primary border-0 shadow-lg hover:shadow-xl smooth-transition">
              Browse Products
            </Button>
            <Button size="lg" variant="outline" onClick={onAIWorkspaceClick} className="hover:border-primary smooth-transition">
              <Sparkles className="size-4 mr-2" />
              AI Design Studio
            </Button>
          </div>
        </div>
      </div>

      {/* Categories Grid */}
      <div className="container mx-auto px-6 md:px-8 py-20 md:py-24 animate-slide-in">
        <h2 className="mb-12 text-center text-foreground">Shop by Category</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-5 md:gap-6">
          {categories.map((category) => {
            const Icon = category.icon;
            return (
              <Card
                key={category.id}
                className="cursor-pointer border-2 border-border bg-card group hover:shadow-xl smooth-transition rounded-3xl overflow-hidden"
                onClick={() => onCategorySelect(category.id)}
              >
                <CardContent className="p-6 text-center relative">
                  <div className={`bg-gradient-to-br ${category.color} rounded-2xl size-16 mx-auto mb-4 flex items-center justify-center group-hover:scale-110 smooth-transition shadow-md`}>
                    <Icon className="size-8 text-foreground" />
                  </div>
                  <h4 className="text-foreground group-hover:text-primary smooth-transition">{category.name}</h4>
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 smooth-transition pointer-events-none rounded-3xl" />
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Features */}
      <div className="bg-muted/50 py-20 md:py-24 animate-fade-in">
        <div className="container mx-auto px-6 md:px-8">
          <h2 className="mb-16 text-center">Why Choose Us</h2>
          <div className="grid md:grid-cols-3 gap-10 md:gap-12">
            <div className="text-center group">
              <div className="bg-primary/10 rounded-full size-16 mx-auto mb-6 flex items-center justify-center group-hover:scale-110 smooth-transition shadow-lg">
                <Sparkles className="size-8 text-primary animate-float" />
              </div>
              <h3 className="mb-4 group-hover:text-primary smooth-transition">AI-Powered Design</h3>
              <p className="text-muted-foreground">
                Create stunning designs with our AI assistant - just describe what you want
              </p>
            </div>
            <div className="text-center group">
              <div className="bg-secondary/10 rounded-full size-16 mx-auto mb-6 flex items-center justify-center group-hover:scale-110 smooth-transition shadow-lg">
                <Gift className="size-8 text-secondary" />
              </div>
              <h3 className="mb-4 group-hover:text-secondary smooth-transition">Handmade Quality</h3>
              <p className="text-muted-foreground">
                Every crochet item is lovingly handmade with premium materials
              </p>
            </div>
            <div className="text-center group">
              <div className="bg-accent/10 rounded-full size-16 mx-auto mb-6 flex items-center justify-center group-hover:scale-110 smooth-transition shadow-lg">
                <Palette className="size-8 text-accent" />
              </div>
              <h3 className="mb-4 group-hover:text-accent smooth-transition">Custom Everything</h3>
              <p className="text-muted-foreground">
                Upload your own designs or work with us to create something unique
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Features Showcase */}
      <FeaturesShowcase />

      {/* Shirt Pricing Guide */}
      <div className="container mx-auto px-6 md:px-8 py-20 md:py-24">
        <ShirtPricingGuide 
          onSelectBrand={(brandId) => onCategorySelect('shirts')}
        />
      </div>

      {/* Money Bouquet Showcase */}
      <MoneyBouquetShowcase 
        onOrderClick={(tierId) => onCategorySelect('bouquets')}
      />

      {/* FAQ */}
      <FAQ />

      {/* Newsletter */}
      <Newsletter />

      {/* Footer */}
      <Footer onNavigate={onNavigateToPage} />
    </div>
  );
}
