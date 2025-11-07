import { Banknote, Flower2, Sparkles, CheckCircle2 } from 'lucide-react';
import { Card, CardContent } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { motion } from 'motion/react';

export interface PricingTier {
  id: string;
  billRange: string;
  billCount: string;
  price: number;
  isPopular?: boolean;
}

export const MONEY_BOUQUET_PRICING: PricingTier[] = [
  { id: '1', billRange: '10-20 pcs', billCount: '10-20', price: 400 },
  { id: '2', billRange: '21-30 pcs', billCount: '21-30', price: 500, isPopular: true },
  { id: '3', billRange: '31-40 pcs', billCount: '31-40', price: 600 },
  { id: '4', billRange: '41-50 pcs', billCount: '41-50', price: 700 },
  { id: '5', billRange: '51-60 pcs', billCount: '51-60', price: 850 },
  { id: '6', billRange: '61-70 pcs', billCount: '61-70', price: 1000 },
  { id: '7', billRange: '71-80 pcs', billCount: '71-80', price: 1200 },
  { id: '8', billRange: '81-90 pcs', billCount: '81-90', price: 1500 },
  { id: '9', billRange: '91-100 pcs', billCount: '91-100', price: 1800 },
];

interface MoneyBouquetPricingProps {
  selectedTierId?: string;
  onSelectTier: (tierId: string) => void;
  onOrderNow?: () => void;
  compact?: boolean;
}

export function MoneyBouquetPricing({ 
  selectedTierId, 
  onSelectTier, 
  onOrderNow,
  compact = false 
}: MoneyBouquetPricingProps) {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="flex items-center justify-center gap-2 mb-3">
          <Flower2 className="size-6 text-accent-foreground" />
          <h3 className="text-2xl font-bold">Money Bouquet Pricing</h3>
          <Banknote className="size-6 text-accent-foreground" />
        </div>
        <p className="text-sm text-muted-foreground max-w-2xl mx-auto">
          Choose the perfect size for your special occasion. Prices vary depending on the number of bills included.
        </p>
      </div>

      {/* Pricing Grid */}
      <div className={`grid ${compact ? 'grid-cols-2 md:grid-cols-3' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'} gap-4`}>
        {MONEY_BOUQUET_PRICING.map((tier, index) => {
          const isSelected = selectedTierId === tier.id;
          
          return (
            <motion.div
              key={tier.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Card
                className={`
                  relative overflow-hidden cursor-pointer transition-all duration-300 border-2
                  ${isSelected 
                    ? 'border-primary shadow-lg scale-105 bg-primary/5' 
                    : tier.isPopular 
                      ? 'border-accent/50 hover:border-accent bg-accent/5' 
                      : 'border-border hover:border-primary/50'
                  }
                  ${tier.isPopular ? 'ring-2 ring-accent/20' : ''}
                `}
                onClick={() => onSelectTier(tier.id)}
              >
                {tier.isPopular && (
                  <div className="absolute top-0 right-0">
                    <Badge className="bg-accent text-accent-foreground rounded-none rounded-bl-lg px-3 py-1">
                      <Sparkles className="size-3 mr-1" />
                      Popular
                    </Badge>
                  </div>
                )}

                <CardContent className={`${tier.isPopular ? 'pt-10' : 'pt-6'} pb-6 text-center`}>
                  {/* Icon */}
                  <div className={`
                    inline-flex items-center justify-center w-12 h-12 rounded-full mb-4
                    ${isSelected 
                      ? 'bg-primary text-primary-foreground' 
                      : tier.isPopular 
                        ? 'bg-accent/20 text-accent-foreground'
                        : 'bg-muted text-muted-foreground'
                    }
                  `}>
                    {isSelected ? (
                      <CheckCircle2 className="size-6" />
                    ) : (
                      <Banknote className="size-6" />
                    )}
                  </div>

                  {/* Bill Range */}
                  <div className="mb-2">
                    <p className="text-sm text-muted-foreground mb-1">Number of Bills</p>
                    <h4 className="text-xl font-bold">{tier.billRange}</h4>
                  </div>

                  {/* Price */}
                  <div className={`
                    py-3 px-4 rounded-lg mb-2
                    ${isSelected 
                      ? 'bg-primary text-primary-foreground' 
                      : tier.isPopular 
                        ? 'bg-accent/20 text-accent-foreground'
                        : 'bg-muted'
                    }
                  `}>
                    <div className="flex items-center justify-center gap-1">
                      <span className="text-sm opacity-80">₱</span>
                      <span className="text-2xl font-bold">
                        {tier.price.toLocaleString()}
                      </span>
                    </div>
                  </div>

                  {/* Selection Indicator */}
                  {isSelected && (
                    <p className="text-xs text-primary font-medium mt-2">
                      ✓ Selected
                    </p>
                  )}
                </CardContent>

                {/* Decorative gradient */}
                <div className={`
                  absolute inset-0 opacity-5 pointer-events-none
                  ${tier.isPopular ? 'bg-gradient-to-br from-accent to-transparent' : 'bg-gradient-to-br from-primary to-transparent'}
                `} />
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Caption & CTA */}
      <div className="text-center space-y-4 pt-4">
        <div className="flex items-start justify-center gap-2 text-sm text-muted-foreground max-w-2xl mx-auto">
          <Sparkles className="size-4 mt-0.5 flex-shrink-0 text-accent-foreground" />
          <p>
            All bouquets are beautifully arranged with fresh flowers and personalized touches. 
            Perfect for graduations, birthdays, and special celebrations!
          </p>
        </div>

        {onOrderNow && (
          <div className="flex flex-col sm:flex-row gap-3 justify-center items-center">
            <Button
              onClick={onOrderNow}
              size="lg"
              className="gradient-bg-primary min-w-[200px]"
              disabled={!selectedTierId}
            >
              <Banknote className="size-4 mr-2" />
              Order Now
            </Button>
            <p className="text-xs text-muted-foreground">
              Select a tier to continue
            </p>
          </div>
        )}
      </div>

      {/* Additional Info Card */}
      <Card className="border-2 border-accent/30 bg-accent/5">
        <CardContent className="pt-6 pb-6">
          <div className="flex flex-col md:flex-row gap-4 items-start md:items-center">
            <div className="flex-shrink-0">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-accent/20">
                <Flower2 className="size-6 text-accent-foreground" />
              </div>
            </div>
            <div className="flex-1">
              <h4 className="font-semibold mb-1">Customization Available</h4>
              <p className="text-sm text-muted-foreground">
                Want a specific color scheme, flower type, or special message? Contact us to create your perfect money bouquet!
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
