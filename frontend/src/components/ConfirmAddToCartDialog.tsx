import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from './ui/dialog';
import { Button } from './ui/button';
import { Product } from '../lib/types';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { ShoppingCart, Sparkles, Banknote, Info, Shirt } from 'lucide-react';
import { motion } from 'motion/react';
import { MONEY_BOUQUET_PRICING } from './MoneyBouquetPricing';
import { Alert, AlertDescription } from './ui/alert';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Label } from './ui/label';

// Shirt Pricing Data
const SHIRT_BRANDS = [
  {
    id: 'economy',
    name: 'Economy Line',
    brands: ['Yalex', 'Softex', 'Thanos'],
    icon: '👕',
  },
  {
    id: 'premium',
    name: 'Premium Line',
    brands: ['Gildan', 'Active Life', 'Dokie', 'Blue Corner', 'Kentucky'],
    icon: '👔',
  },
  {
    id: 'drifit',
    name: 'Drifit Collection',
    brands: ['Drifit Performance'],
    icon: '⚡',
  },
];

const SHIRT_SIZES = [
  { id: 'xs-s', label: 'XS – Small', economyPrice: 250, premiumPrice: 300, drifitPrice: 200 },
  { id: 'm-l', label: 'Medium – Large', economyPrice: 280, premiumPrice: 320, drifitPrice: 200 },
  { id: 'xl-2xl', label: 'XL – 2XL', economyPrice: 320, premiumPrice: 370, drifitPrice: 200 },
  { id: '3xl-4xl', label: '3XL – 4XL', economyPrice: 350, premiumPrice: 400, drifitPrice: 200 },
];

interface ConfirmAddToCartDialogProps {
  open: boolean;
  product: Product | null;
  onConfirm: (selectedPrice?: number, selectedTierInfo?: string) => void;
  onCancel: () => void;
}

export function ConfirmAddToCartDialog({ open, product, onConfirm, onCancel }: ConfirmAddToCartDialogProps) {
  const [selectedTierId, setSelectedTierId] = useState('');
  const [selectedPrice, setSelectedPrice] = useState(0);
  
  // Shirt-specific state
  const [selectedBrand, setSelectedBrand] = useState('');
  const [selectedSize, setSelectedSize] = useState('');
  const [calculatedPrice, setCalculatedPrice] = useState(0);

  useEffect(() => {
    if (product) {
      setSelectedPrice(product.price);
    }
  }, [product]);

  useEffect(() => {
    if (!open) {
      setSelectedTierId('');
      setSelectedBrand('');
      setSelectedSize('');
      setCalculatedPrice(0);
    }
  }, [open]);

  // Calculate shirt price when brand or size changes
  useEffect(() => {
    if (selectedBrand && selectedSize) {
      const size = SHIRT_SIZES.find(s => s.id === selectedSize);
      if (size) {
        let price = 0;
        if (selectedBrand === 'economy') price = size.economyPrice;
        else if (selectedBrand === 'premium') price = size.premiumPrice;
        else if (selectedBrand === 'drifit') price = size.drifitPrice;
        setCalculatedPrice(price);
      }
    }
  }, [selectedBrand, selectedSize]);

  if (!product) return null;

  const isMoneyBouquet = product.name === 'Money Bouquet';
  const isShirt = product.category === 'shirts';
  const selectedTier = MONEY_BOUQUET_PRICING.find(t => t.id === selectedTierId);
  const selectedBrandData = SHIRT_BRANDS.find(b => b.id === selectedBrand);
  const selectedSizeData = SHIRT_SIZES.find(s => s.id === selectedSize);

  const handleTierSelect = (tierId: string) => {
    const tier = MONEY_BOUQUET_PRICING.find(t => t.id === tierId);
    if (tier) {
      setSelectedTierId(tierId);
      setSelectedPrice(tier.price);
    }
  };

  const handleValueChange = (value: string) => {
    handleTierSelect(value);
  };

  const handleConfirm = () => {
    if (isMoneyBouquet && selectedTier) {
      onConfirm(selectedTier.price, `${selectedTier.billRange} - ₱${selectedTier.price}`);
    } else if (isShirt && selectedBrandData && selectedSizeData) {
      const brandInfo = `${selectedBrandData.name} (${selectedBrandData.brands.join(', ')})`;
      onConfirm(calculatedPrice, `${brandInfo} - ${selectedSizeData.label} - ₱${calculatedPrice}`);
    } else {
      onConfirm();
    }
  };

  return (
    <Dialog open={open} onOpenChange={onCancel}>
      <DialogContent className="max-w-md bg-gradient-to-br from-[#fef8f3] to-white dark:from-[#2d2420] dark:to-[#1a1614] border-2 border-[#e8d5c4] dark:border-[#3d342f] rounded-3xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-[#3d2817] dark:text-[#f8ede3]">
            <div className="p-2 rounded-xl bg-[#f8ede3] dark:bg-[#1a1614]">
              {isMoneyBouquet ? (
                <Banknote className="size-5 text-[#8b6f47] dark:text-[#c4a57b]" />
              ) : isShirt ? (
                <Shirt className="size-5 text-[#8b6f47] dark:text-[#c4a57b]" />
              ) : (
                <ShoppingCart className="size-5 text-[#8b6f47] dark:text-[#c4a57b]" />
              )}
            </div>
            {isMoneyBouquet ? 'Choose Your Money Bouquet' : isShirt ? 'Customize Your Shirt' : 'Add to Cart?'}
          </DialogTitle>
          <DialogDescription className="text-[#8b6f47] dark:text-[#a89178]">
            {isMoneyBouquet 
              ? 'Select the number of bills for your custom money bouquet'
              : isShirt 
              ? 'Select brand and size for accurate pricing'
              : 'Confirm to add this handcrafted item to your cart'
            }
          </DialogDescription>
        </DialogHeader>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex gap-4 my-4 p-4 rounded-2xl bg-white dark:bg-[#241e1c] border border-[#e8d5c4] dark:border-[#3d342f]"
        >
          <div className="w-24 h-24 rounded-xl overflow-hidden bg-[#f8ede3] dark:bg-[#1a1614] flex-shrink-0">
            <ImageWithFallback
              src={product.image}
              alt={product.name}
              className="size-full object-cover"
            />
          </div>
          <div className="flex-1">
            <h4 className="mb-1 text-[#3d2817] dark:text-[#f8ede3]">{product.name}</h4>
            <p className="text-sm text-[#8b6f47] dark:text-[#a89178] line-clamp-2 mb-2">
              {product.description}
            </p>
            <p className="text-[#8b6f47] dark:text-[#c4a57b]">
              {isMoneyBouquet && selectedTier 
                ? `₱${selectedTier.price}` 
                : isShirt && calculatedPrice > 0 
                ? `₱${calculatedPrice}` 
                : `₱${product.price}`}
            </p>
          </div>
        </motion.div>

        {isShirt && (
          <div className="space-y-4 mb-4">
            {/* Info Alert */}
            <Alert className="border-[#e8d5c4] dark:border-[#3d342f] bg-[#f8ede3]/50 dark:bg-[#1a1614]/50">
              <Info className="size-4 text-[#8b6f47] dark:text-[#c4a57b]" />
              <AlertDescription className="text-sm text-[#8b6f47] dark:text-[#a89178]">
                Select your preferred brand and size. Prices vary by brand and size range.
              </AlertDescription>
            </Alert>

            {/* Brand Selection */}
            <div className="space-y-2">
              <Label htmlFor="brand-select" className="text-[#3d2817] dark:text-[#f8ede3] flex items-center gap-2">
                <Shirt className="size-4" />
                Select Brand Type
              </Label>
              <Select value={selectedBrand} onValueChange={setSelectedBrand}>
                <SelectTrigger 
                  id="brand-select"
                  className="w-full rounded-xl border-2 border-[#e8d5c4] dark:border-[#3d342f] bg-white dark:bg-[#241e1c] text-[#3d2817] dark:text-[#f8ede3] hover:border-[#8b6f47] dark:hover:border-[#c4a57b] smooth-transition"
                >
                  <SelectValue placeholder="Choose brand type..." />
                </SelectTrigger>
                <SelectContent className="rounded-xl border-2 border-[#e8d5c4] dark:border-[#3d342f] bg-white dark:bg-[#241e1c]">
                  {SHIRT_BRANDS.map((brand) => (
                    <SelectItem 
                      key={brand.id} 
                      value={brand.id}
                      className="text-[#3d2817] dark:text-[#f8ede3] focus:bg-[#f8ede3] dark:focus:bg-[#1a1614] rounded-lg cursor-pointer"
                    >
                      <div className="flex items-center gap-2">
                        <span>{brand.icon}</span>
                        <div className="flex flex-col items-start">
                          <span className="font-semibold">{brand.name}</span>
                          <span className="text-xs text-[#8b6f47] dark:text-[#a89178]">{brand.brands.join(', ')}</span>
                        </div>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Size Selection */}
            <div className="space-y-2">
              <Label htmlFor="size-select" className="text-[#3d2817] dark:text-[#f8ede3] flex items-center gap-2">
                <Shirt className="size-4" />
                Select Size Range
              </Label>
              <Select value={selectedSize} onValueChange={setSelectedSize} disabled={!selectedBrand}>
                <SelectTrigger 
                  id="size-select"
                  className="w-full rounded-xl border-2 border-[#e8d5c4] dark:border-[#3d342f] bg-white dark:bg-[#241e1c] text-[#3d2817] dark:text-[#f8ede3] hover:border-[#8b6f47] dark:hover:border-[#c4a57b] smooth-transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <SelectValue placeholder="Choose size..." />
                </SelectTrigger>
                <SelectContent className="rounded-xl border-2 border-[#e8d5c4] dark:border-[#3d342f] bg-white dark:bg-[#241e1c]">
                  {SHIRT_SIZES.map((size) => {
                    let price = 0;
                    if (selectedBrand === 'economy') price = size.economyPrice;
                    else if (selectedBrand === 'premium') price = size.premiumPrice;
                    else if (selectedBrand === 'drifit') price = size.drifitPrice;
                    
                    return (
                      <SelectItem 
                        key={size.id} 
                        value={size.id}
                        className="text-[#3d2817] dark:text-[#f8ede3] focus:bg-[#f8ede3] dark:focus:bg-[#1a1614] rounded-lg cursor-pointer"
                      >
                        <div className="flex items-center justify-between w-full gap-4">
                          <span>{size.label}</span>
                          <span className="font-semibold text-[#8b6f47] dark:text-[#c4a57b]">
                            ₱{price}
                          </span>
                        </div>
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            </div>

            {/* Price Display */}
            {selectedBrand && selectedSize && calculatedPrice > 0 && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="p-4 rounded-xl bg-gradient-to-br from-[#f8ede3] to-white dark:from-[#1a1614] dark:to-[#241e1c] border-2 border-[#8b6f47] dark:border-[#c4a57b]"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-[#8b6f47] dark:text-[#a89178]">Final Price</p>
                    <p className="text-xs text-[#8b6f47] dark:text-[#a89178] mt-1">
                      {selectedBrandData?.name} • {selectedSizeData?.label}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-3xl font-bold text-[#3d2817] dark:text-[#f8ede3]">
                      ₱{calculatedPrice}
                    </p>
                  </div>
                </div>
              </motion.div>
            )}

            {(!selectedBrand || !selectedSize) && (
              <Alert className="border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/20">
                <Sparkles className="size-4 text-amber-600 dark:text-amber-400" />
                <AlertDescription className="text-sm text-amber-800 dark:text-amber-300">
                  Please select both brand type and size to continue
                </AlertDescription>
              </Alert>
            )}
          </div>
        )}

        {isMoneyBouquet && (
          <div className="space-y-4 mb-4">
            {/* Info Alert */}
            <Alert className="border-[#e8d5c4] dark:border-[#3d342f] bg-[#f8ede3]/50 dark:bg-[#1a1614]/50">
              <Info className="size-4 text-[#8b6f47] dark:text-[#c4a57b]" />
              <AlertDescription className="text-sm text-[#8b6f47] dark:text-[#a89178]">
                Perfect for graduations, birthdays, and special celebrations. Each bouquet is beautifully crafted with fresh flowers!
              </AlertDescription>
            </Alert>

            {/* Dropdown Selection */}
            <div className="space-y-2">
              <Label htmlFor="tier-select" className="text-[#3d2817] dark:text-[#f8ede3] flex items-center gap-2">
                <Banknote className="size-4" />
                Select Bill Count
              </Label>
              <Select value={selectedTierId} onValueChange={handleValueChange}>
                <SelectTrigger 
                  id="tier-select"
                  className="w-full rounded-xl border-2 border-[#e8d5c4] dark:border-[#3d342f] bg-white dark:bg-[#241e1c] text-[#3d2817] dark:text-[#f8ede3] hover:border-[#8b6f47] dark:hover:border-[#c4a57b] smooth-transition"
                >
                  <SelectValue placeholder="Choose number of bills..." />
                </SelectTrigger>
                <SelectContent className="rounded-xl border-2 border-[#e8d5c4] dark:border-[#3d342f] bg-white dark:bg-[#241e1c]">
                  {MONEY_BOUQUET_PRICING.map((tier) => (
                    <SelectItem 
                      key={tier.id} 
                      value={tier.id}
                      className="text-[#3d2817] dark:text-[#f8ede3] focus:bg-[#f8ede3] dark:focus:bg-[#1a1614] rounded-lg cursor-pointer"
                    >
                      <div className="flex items-center justify-between w-full gap-4">
                        <span className="flex items-center gap-2">
                          {tier.icon}
                          <span>{tier.billRange}</span>
                          {tier.popular && (
                            <span className="text-xs bg-gradient-to-r from-[#8b6f47] to-[#a68357] text-white px-2 py-0.5 rounded-full">
                              Popular
                            </span>
                          )}
                        </span>
                        <span className="font-semibold text-[#8b6f47] dark:text-[#c4a57b]">
                          ₱{tier.price}
                        </span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {!selectedTierId && (
              <Alert className="border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/20">
                <Sparkles className="size-4 text-amber-600 dark:text-amber-400" />
                <AlertDescription className="text-sm text-amber-800 dark:text-amber-300">
                  Please select a bill count option to continue
                </AlertDescription>
              </Alert>
            )}
          </div>
        )}

        <DialogFooter className="gap-2 sm:gap-0">
          <Button 
            variant="outline" 
            onClick={onCancel}
            className="rounded-full border-2 border-[#e8d5c4] dark:border-[#3d342f] hover:bg-[#f8ede3] dark:hover:bg-[#241e1c] text-[#8b6f47] dark:text-[#c4a57b]"
          >
            Cancel
          </Button>
          <Button
            onClick={handleConfirm}
            disabled={(isMoneyBouquet && !selectedTierId) || (isShirt && (!selectedBrand || !selectedSize))}
            className="rounded-full bg-gradient-to-r from-[#8b6f47] to-[#a68357] hover:from-[#6d5737] hover:to-[#8b6f47] text-white border-0 shadow-md hover:shadow-lg smooth-transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Sparkles className="size-4 mr-2" />
            {isMoneyBouquet && selectedTier 
              ? `Add to Cart - ₱${selectedTier.price}` 
              : isShirt && calculatedPrice > 0
              ? `Add to Cart - ₱${calculatedPrice}`
              : 'Add to Cart'
            }
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
