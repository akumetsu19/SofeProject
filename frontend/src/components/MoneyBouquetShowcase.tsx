import { Card, CardContent } from './ui/card';
import { Button } from './ui/button';
import { MoneyBouquetPricing } from './MoneyBouquetPricing';
import { Banknote, Flower2, Gift, Heart, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import { ImageWithFallback } from './figma/ImageWithFallback';

interface MoneyBouquetShowcaseProps {
  onOrderClick?: (tierId: string) => void;
}

export function MoneyBouquetShowcase({ onOrderClick }: MoneyBouquetShowcaseProps) {
  const [selectedTierId, setSelectedTierId] = useState('2'); // Default to popular option

  const handleOrderNow = () => {
    if (selectedTierId && onOrderClick) {
      onOrderClick(selectedTierId);
    }
  };

  return (
    <div className="py-16 bg-gradient-to-b from-background via-accent/5 to-background">
      <div className="container mx-auto px-4">
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <div className="inline-flex items-center justify-center gap-2 mb-4">
            <Flower2 className="size-8 text-accent-foreground" />
            <h2 className="text-4xl font-bold">Money Bouquets</h2>
            <Banknote className="size-8 text-accent-foreground" />
          </div>
          <p className="text-muted-foreground text-lg max-w-3xl mx-auto">
            Make your gift extra special with our beautifully crafted money bouquets. 
            Perfect for graduations, birthdays, weddings, and celebrations!
          </p>
        </motion.div>

        {/* Feature Highlights */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12"
        >
          <Card className="border-2 card-elevated bg-gradient-to-br from-accent/10 to-background">
            <CardContent className="pt-6 pb-6 text-center">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-accent/20 text-accent-foreground mb-4">
                <Gift className="size-6" />
              </div>
              <h3 className="font-semibold mb-2">Beautifully Crafted</h3>
              <p className="text-sm text-muted-foreground">
                Each bouquet is carefully arranged with fresh flowers and decorative elements
              </p>
            </CardContent>
          </Card>

          <Card className="border-2 card-elevated bg-gradient-to-br from-primary/10 to-background">
            <CardContent className="pt-6 pb-6 text-center">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary/20 text-primary mb-4">
                <Banknote className="size-6" />
              </div>
              <h3 className="font-semibold mb-2">Customizable Amount</h3>
              <p className="text-sm text-muted-foreground">
                Choose from 10 to 100 bills to match your budget and occasion
              </p>
            </CardContent>
          </Card>

          <Card className="border-2 card-elevated bg-gradient-to-br from-secondary/10 to-background">
            <CardContent className="pt-6 pb-6 text-center">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-secondary/20 text-secondary-foreground mb-4">
                <Heart className="size-6" />
              </div>
              <h3 className="font-semibold mb-2">Memorable Gift</h3>
              <p className="text-sm text-muted-foreground">
                A unique and thoughtful way to give cash that they'll remember forever
              </p>
            </CardContent>
          </Card>
        </motion.div>

        {/* Sample Image Gallery */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-12"
        >
          <Card className="border-2 overflow-hidden">
            <CardContent className="p-0">
              <div className="relative w-full">
                <ImageWithFallback
                  src="/images/money_boquet.jpg"
                  alt="Beautiful money bouquet with pink roses and arranged bills"
                  className="w-full h-auto object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent flex items-end">
                  <div className="p-6 text-white w-full">
                    <p className="text-lg font-semibold mb-1">Beautifully Crafted Money Bouquets</p>
                    <p className="text-sm opacity-90">
                      Each bouquet is carefully arranged with fresh flowers, decorative elements, and your cash gift
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Pricing Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <MoneyBouquetPricing
            selectedTierId={selectedTierId}
            onSelectTier={setSelectedTierId}
            onOrderNow={handleOrderNow}
          />
        </motion.div>

        {/* Testimonial */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mt-12"
        >
          <Card className="border-2 bg-gradient-to-br from-accent/10 via-background to-primary/10">
            <CardContent className="pt-8 pb-8">
              <div className="max-w-3xl mx-auto text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-accent/20 mb-6">
                  <Heart className="size-8 text-accent-foreground" />
                </div>
                <blockquote className="text-lg italic mb-4">
                  "The money bouquet I ordered for my daughter's graduation was absolutely stunning! 
                  Everyone at the party was amazed by how beautiful and creative it was. 
                  It's such a thoughtful way to give a monetary gift!"
                </blockquote>
                <p className="font-semibold">— Maria S.</p>
                <p className="text-sm text-muted-foreground">Happy Customer</p>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
