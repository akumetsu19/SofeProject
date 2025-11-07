import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Separator } from './ui/separator';
import { Alert, AlertDescription } from './ui/alert';
import { Shirt, Sparkles, Info, ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';

interface PricingTier {
  sizeRange: string;
  price: number;
}

interface BrandGroup {
  id: string;
  title: string;
  brands: string[];
  pricing: PricingTier[];
  color: string;
  icon?: string;
}

const SHIRT_PRICING: BrandGroup[] = [
  {
    id: 'economy',
    title: 'Economy Line',
    brands: ['Yalex', 'Softex', 'Thanos'],
    pricing: [
      { sizeRange: 'XS – Small', price: 250 },
      { sizeRange: 'Medium – Large', price: 280 },
      { sizeRange: 'XL – 2XL', price: 320 },
      { sizeRange: '3XL – 4XL', price: 350 },
    ],
    color: 'from-emerald-50 to-teal-50 dark:from-emerald-950/20 dark:to-teal-950/20',
    icon: '👕',
  },
  {
    id: 'premium',
    title: 'Premium Line',
    brands: ['Gildan', 'Active Life', 'Dokie', 'Blue Corner', 'Kentucky'],
    pricing: [
      { sizeRange: 'XS – Small', price: 300 },
      { sizeRange: 'Medium – Large', price: 320 },
      { sizeRange: 'XL – 2XL', price: 370 },
      { sizeRange: '3XL – 4XL', price: 400 },
    ],
    color: 'from-blue-50 to-indigo-50 dark:from-blue-950/20 dark:to-indigo-950/20',
    icon: '👔',
  },
  {
    id: 'drifit',
    title: 'Drifit Collection',
    brands: ['Drifit Performance'],
    pricing: [
      { sizeRange: 'All Sizes (XS – 4XL)', price: 200 },
    ],
    color: 'from-purple-50 to-pink-50 dark:from-purple-950/20 dark:to-pink-950/20',
    icon: '⚡',
  },
];

interface ShirtPricingGuideProps {
  onSelectBrand?: (brandId: string) => void;
  compact?: boolean;
}

export function ShirtPricingGuide({ onSelectBrand, compact = false }: ShirtPricingGuideProps) {
  return (
    <div className="w-full space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center space-y-2"
      >
        <div className="flex items-center justify-center gap-2 mb-2">
          <Shirt className="size-8 text-[#8b6f47] dark:text-[#c4a57b]" />
          <h2 className="text-[#3d2817] dark:text-[#f8ede3]">Shirt Printing Price Guide</h2>
        </div>
        <p className="text-[#8b6f47] dark:text-[#a89178] max-w-2xl mx-auto">
          Choose from our curated selection of quality shirt brands. All prices include basic printing.
        </p>
      </motion.div>

      {/* Info Alert */}
      <Alert className="border-[#e8d5c4] dark:border-[#3d342f] bg-[#f8ede3]/50 dark:bg-[#1a1614]/50">
        <Info className="size-4 text-[#8b6f47] dark:text-[#c4a57b]" />
        <AlertDescription className="text-sm text-[#8b6f47] dark:text-[#a89178]">
          <strong>Note:</strong> Prices may vary depending on the brand, size, and design complexity. Contact us for custom designs and bulk orders.
        </AlertDescription>
      </Alert>

      {/* Pricing Cards Grid */}
      <div className={`grid gap-6 ${compact ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'}`}>
        {SHIRT_PRICING.map((group, index) => (
          <motion.div
            key={group.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card className={`overflow-hidden border-2 border-[#e8d5c4] dark:border-[#3d342f] rounded-3xl h-full flex flex-col bg-gradient-to-br ${group.color} backdrop-blur-sm hover:shadow-xl smooth-transition`}>
              <CardHeader className="pb-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="flex items-center gap-2 text-[#3d2817] dark:text-[#f8ede3] mb-2">
                      <span className="text-2xl">{group.icon}</span>
                      {group.title}
                    </CardTitle>
                    <CardDescription className="text-[#8b6f47] dark:text-[#a89178]">
                      {group.brands.join(', ')}
                    </CardDescription>
                  </div>
                  {group.id === 'drifit' && (
                    <Badge className="bg-gradient-to-r from-[#8b6f47] to-[#a68357] text-white border-0 rounded-full">
                      <Sparkles className="size-3 mr-1" />
                      Value
                    </Badge>
                  )}
                </div>
              </CardHeader>

              <Separator className="bg-[#e8d5c4] dark:bg-[#3d342f]" />

              <CardContent className="pt-6 flex-grow">
                <div className="space-y-3">
                  {group.pricing.map((tier, i) => (
                    <div key={i}>
                      <div className="flex items-center justify-between p-3 rounded-xl bg-white/80 dark:bg-[#241e1c]/80 border border-[#e8d5c4] dark:border-[#3d342f] hover:border-[#8b6f47] dark:hover:border-[#c4a57b] smooth-transition">
                        <div className="flex-1">
                          <p className="text-sm text-[#8b6f47] dark:text-[#a89178]">
                            {tier.sizeRange}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-[#3d2817] dark:text-[#f8ede3]">
                            ₱{tier.price}
                          </p>
                        </div>
                      </div>
                      {i < group.pricing.length - 1 && (
                        <div className="h-2" />
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>

              <CardFooter className="pt-4">
                <Button
                  onClick={() => onSelectBrand?.(group.id)}
                  className="w-full rounded-full bg-gradient-to-r from-[#8b6f47] to-[#a68357] hover:from-[#6d5737] hover:to-[#8b6f47] text-white border-0 shadow-md hover:shadow-lg smooth-transition"
                >
                  <Shirt className="size-4 mr-2" />
                  Order {group.title}
                  <ArrowRight className="size-4 ml-2" />
                </Button>
              </CardFooter>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Additional Info */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="p-6 rounded-2xl bg-gradient-to-br from-[#fef8f3] to-white dark:from-[#2d2420] dark:to-[#1a1614] border-2 border-[#e8d5c4] dark:border-[#3d342f]"
      >
        <div className="flex flex-col md:flex-row items-start md:items-center gap-4">
          <div className="p-3 rounded-xl bg-[#f8ede3] dark:bg-[#1a1614]">
            <Sparkles className="size-6 text-[#8b6f47] dark:text-[#c4a57b]" />
          </div>
          <div className="flex-1">
            <h3 className="mb-1 text-[#3d2817] dark:text-[#f8ede3]">
              What's Included?
            </h3>
            <p className="text-sm text-[#8b6f47] dark:text-[#a89178]">
              All prices include basic single-color printing. For full-color designs, special prints, or bulk orders (10+ pieces), contact us for special pricing!
            </p>
          </div>
        </div>
      </motion.div>

      {/* Brand Details Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl bg-white dark:bg-[#241e1c] border border-[#e8d5c4] dark:border-[#3d342f]">
          <div className="flex items-center gap-3 mb-2">
            <div className="size-10 rounded-full bg-emerald-100 dark:bg-emerald-950 flex items-center justify-center text-lg">
              👕
            </div>
            <h4 className="text-[#3d2817] dark:text-[#f8ede3]">Economy Line</h4>
          </div>
          <p className="text-sm text-[#8b6f47] dark:text-[#a89178]">
            Great for everyday wear and large orders. Comfortable cotton blend.
          </p>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-[#241e1c] border border-[#e8d5c4] dark:border-[#3d342f]">
          <div className="flex items-center gap-3 mb-2">
            <div className="size-10 rounded-full bg-blue-100 dark:bg-blue-950 flex items-center justify-center text-lg">
              👔
            </div>
            <h4 className="text-[#3d2817] dark:text-[#f8ede3]">Premium Line</h4>
          </div>
          <p className="text-sm text-[#8b6f47] dark:text-[#a89178]">
            Superior quality fabrics with better durability and print retention.
          </p>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-[#241e1c] border border-[#e8d5c4] dark:border-[#3d342f]">
          <div className="flex items-center gap-3 mb-2">
            <div className="size-10 rounded-full bg-purple-100 dark:bg-purple-950 flex items-center justify-center text-lg">
              ⚡
            </div>
            <h4 className="text-[#3d2817] dark:text-[#f8ede3]">Drifit Collection</h4>
          </div>
          <p className="text-sm text-[#8b6f47] dark:text-[#a89178]">
            Moisture-wicking performance fabric. Perfect for sports and active wear.
          </p>
        </div>
      </div>
    </div>
  );
}

export { SHIRT_PRICING };
