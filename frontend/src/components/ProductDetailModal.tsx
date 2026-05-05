import { useState, useEffect } from 'react';
import { Product } from '../lib/types';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { Button } from './ui/button';
import { Label } from './ui/label';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { ShoppingCart, Info, Tag, Award } from 'lucide-react';
import { Alert, AlertDescription } from './ui/alert';
import { MoneyBouquetPricing, MONEY_BOUQUET_PRICING } from './MoneyBouquetPricing';
import { ProductVariantSelector } from './ProductVariantSelector';
import { ShirtPricingGuide } from './ShirtPricingGuide';
import { Badge } from './ui/badge';
import { ScrollArea } from './ui/scroll-area';

interface ProductDetailModalProps {
  product: Product | null;
  open: boolean;
  onClose: () => void;
  onAddToCart: (product: Product, options?: { size?: string; material?: string; quantity: number }) => void;
}

export function ProductDetailModal({ product, open, onClose, onAddToCart }: ProductDetailModalProps) {
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedMaterial, setSelectedMaterial] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [currentPrice, setCurrentPrice] = useState(0);
  const [selectedTierId, setSelectedTierId] = useState('');

  useEffect(() => {
    if (product) {
      setCurrentPrice(product.price);
    }
  }, [product]);

  // Handle tier selection for Money Bouquet
  const handleTierSelect = (tierId: string) => {
    const tier = MONEY_BOUQUET_PRICING.find(t => t.id === tierId);
    if (tier) {
      setSelectedTierId(tierId);
      setCurrentPrice(tier.price);
      setSelectedMaterial(`${tier.billRange} - ₱${tier.price}`);
    }
  };

  // Handle size selection
  const handleSizeSelect = (sizeId: string) => {
    setSelectedSize(sizeId);
  };

  // Handle material selection
  const handleMaterialSelect = (materialId: string) => {
    setSelectedMaterial(materialId);

    // Extract price from material string if available
    const material = product?.materials?.find(m => m === materialId);
    if (material) {
      const priceMatch = material.match(/₱(\d+)/);
      if (priceMatch) {
        setCurrentPrice(parseFloat(priceMatch[1]));
      }
    }
  };

  // Reset state when modal opens/closes
  useEffect(() => {
    if (!open) {
      setSelectedSize('');
      setSelectedMaterial('');
      setQuantity(1);
      setSelectedTierId('');
    }
  }, [open]);

  if (!product) return null;

  const handleAddToCart = () => {
    // Create a modified product with the current price
    const productWithPrice = {
      ...product,
      price: currentPrice,
    };

    onAddToCart(productWithPrice, {
      size: selectedSize,
      material: selectedMaterial,
      quantity,
    });
    onClose();
  };

  const isMoneyBouquet = product.name === 'Money Bouquet';
  const isShirt = product.category === 'shirts';
  const selectedTier = MONEY_BOUQUET_PRICING.find(t => t.id === selectedTierId);

  // Prepare size variants
  const sizeVariants = product.sizes?.map(size => ({
    id: size,
    label: size,
    description: 'Available',
  })) || [];

  // Prepare material variants
  const materialVariants = product.materials?.map(material => {
    const parts = material.split(' - ');
    const label = parts[0];
    const priceMatch = material.match(/₱(\d+)/);
    const price = priceMatch ? parseFloat(priceMatch[1]) : undefined;

    return {
      id: material,
      label: label,
      price: price,
    };
  }) || [];

  // Determine variant title
  const getVariantTitle = () => {
    if (product.category === 'stickers') return 'Sticker Type';
    if (product.category === 'flyers') return 'Paper Type';
    if (product.category === 'tarpaulins') return 'Banner Size';
    if (product.category === 'lanyards') return 'Lanyard Type';
    if (product.category === 'mugs') return 'Material';
    if (product.category === 'business-cards') return 'Card Stock';
    if (product.category === 'planners') return 'Size';
    if (product.category === 'bouquets') return 'Flower Type';
    return 'Variants';
  };

  const canAddToCart = isMoneyBouquet
    ? selectedTierId
    : ((!product.sizes || selectedSize) && (!product.materials || selectedMaterial));

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="w-[95vw] sm:max-w-[95vw] max-w-[95vw] bg-card border-2 border-border rounded-3xl max-h-[90vh] overflow-hidden p-0">
        <ScrollArea className="max-h-[90vh] p-6">
          <DialogHeader className="space-y-3">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <DialogTitle className="text-foreground text-2xl mb-2">{product.name}</DialogTitle>
                {product.brand && (
                  <div className="flex items-center gap-2">
                    <Award className="size-4 text-primary" />
                    <span className="text-sm font-medium text-primary">{product.brand}</span>
                  </div>
                )}
              </div>
              {product.tags && product.tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5 max-w-xs">
                  {product.tags.slice(0, 3).map((tag, idx) => (
                    <Badge key={idx} variant="secondary" className="text-xs">
                      {tag}
                    </Badge>
                  ))}
                </div>
              )}
            </div>
            <DialogDescription className="text-muted-foreground">
              {isMoneyBouquet
                ? 'Select your preferred bill count and add to cart'
                : 'Configure product options and add to cart'
              }
            </DialogDescription>
          </DialogHeader>

          {isMoneyBouquet ? (
            // Money Bouquet Layout - Full Width Pricing
            <div className="space-y-8 mt-6">
              {/* Product Info */}
              <div className="grid md:grid-cols-2 gap-8">
                <div className="aspect-square overflow-hidden rounded-2xl bg-muted/20">
                  <ImageWithFallback
                    src={product.image}
                    alt={product.name}
                    className="size-full object-cover"
                  />
                </div>
                <div className="space-y-6">
                  <div>
                    <p className="text-muted-foreground leading-relaxed mb-4">
                      Creative cash arrangement perfect for special occasions. Each bouquet is beautifully crafted with fresh flowers and personalized touches.
                    </p>
                    <div className="flex gap-3 text-sm text-muted-foreground bg-accent/10 p-4 rounded-lg border border-accent/30">
                      <Info className="size-4 shrink-0 mt-0.5 text-accent-foreground" />
                      <p>Perfect for graduations, birthdays, anniversaries, and special celebrations. Make your gift memorable!</p>
                    </div>
                  </div>

                  {selectedTierId && (
                    <div className="space-y-4 border-t pt-6">
                      <div>
                        <p className="text-sm text-muted-foreground mb-1">Selected Option</p>
                        <p className="text-xl font-semibold">{selectedTier?.billRange}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground mb-1">Price</p>
                        <p className="text-3xl font-bold text-primary">₱{currentPrice.toFixed(2)}</p>
                      </div>

                      <div className="space-y-3">
                        <Label className="text-sm text-foreground">Quantity</Label>
                        <div className="flex items-center gap-3">
                          <Button
                            type="button"
                            variant="outline"
                            size="icon"
                            onClick={() => setQuantity(Math.max(1, quantity - 1))}
                            className="size-12 rounded-lg"
                          >
                            −
                          </Button>
                          <div className="flex-1 h-12 flex items-center justify-center border border-border rounded-lg">
                            <span className="text-lg">{quantity}</span>
                          </div>
                          <Button
                            type="button"
                            variant="outline"
                            size="icon"
                            onClick={() => setQuantity(quantity + 1)}
                            className="size-12 rounded-lg"
                          >
                            +
                          </Button>
                        </div>
                      </div>

                      {quantity > 1 && (
                        <div className="border-t pt-4">
                          <div className="flex items-center justify-between">
                            <span className="text-sm text-muted-foreground">
                              Subtotal ({quantity} items)
                            </span>
                            <span className="text-2xl font-bold text-primary">
                              ₱{(currentPrice * quantity).toFixed(2)}
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Pricing Table */}
              <MoneyBouquetPricing
                selectedTierId={selectedTierId}
                onSelectTier={handleTierSelect}
                compact={true}
              />

              {/* Add to Cart Button */}
              <div className="flex gap-3 pt-4 border-t">
                <Button
                  onClick={handleAddToCart}
                  disabled={!selectedTierId}
                  className="flex-1 gradient-bg-primary h-12"
                  size="lg"
                >
                  <ShoppingCart className="size-5 mr-2" />
                  Add to Cart - ₱{(currentPrice * quantity).toFixed(2)}
                </Button>
              </div>
            </div>
          ) : (
            // Regular Product Layout
            <div className="grid md:grid-cols-2 gap-12 mt-8">
              {/* Left - Image */}
              <div className="space-y-8">
                <div className="aspect-square overflow-hidden rounded-2xl bg-muted/20 border-2 border-border">
                  <ImageWithFallback
                    src={product.image}
                    alt={product.name}
                    className="size-full object-cover"
                  />
                </div>

                <div>
                  <h4 className="font-semibold mb-3 flex items-center gap-2">
                    <Info className="size-4 text-primary" />
                    Product Details
                  </h4>
                  <p className="text-muted-foreground leading-relaxed">
                    {product.description}
                  </p>
                </div>
              </div>

              {/* Right - Options */}
              <div className="space-y-8">
                <div className="bg-gradient-to-br from-primary/5 to-accent/5 p-6 rounded-2xl border border-primary/20">
                  <p className="text-xs text-muted-foreground mb-1">
                    {selectedMaterial || selectedSize ? 'Selected Price' : 'Starting Price'}
                  </p>
                  <div className="flex items-baseline gap-3">
                    <span className="text-4xl text-foreground font-bold">₱{currentPrice.toFixed(2)}</span>
                    {!selectedMaterial && !selectedSize && materialVariants.length > 0 && (
                      <span className="text-sm text-muted-foreground">and up</span>
                    )}
                  </div>
                </div>

                <div className="h-px bg-border" />

                <div className="space-y-8">
                  {/* Size Variants Grid */}
                  {sizeVariants.length > 0 && (
                    <ProductVariantSelector
                      title="Select Size"
                      variants={sizeVariants}
                      selectedId={selectedSize}
                      onSelectVariant={handleSizeSelect}
                      compact={false}
                      showPrices={false}
                    />
                  )}

                  {/* Material Variants Grid */}
                  {materialVariants.length > 0 && (
                    <ProductVariantSelector
                      title={getVariantTitle()}
                      variants={materialVariants}
                      selectedId={selectedMaterial}
                      onSelectVariant={handleMaterialSelect}
                      compact={false}
                      showPrices={true}
                    />
                  )}

                  <div className="space-y-3">
                    <Label className="text-sm text-foreground">Quantity</Label>
                    <div className="flex items-center gap-3">
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                        className="size-12 rounded-lg"
                      >
                        −
                      </Button>
                      <div className="flex-1 h-12 flex items-center justify-center border border-border rounded-lg">
                        <span className="text-lg">{quantity}</span>
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        onClick={() => setQuantity(quantity + 1)}
                        className="size-12 rounded-lg"
                      >
                        +
                      </Button>
                    </div>
                  </div>
                </div>

                {quantity > 1 && (
                  <>
                    <div className="h-px bg-border" />
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">
                        Subtotal ({quantity} items)
                      </span>
                      <span className="text-2xl text-foreground font-bold">
                        ₱{(currentPrice * quantity).toFixed(2)}
                      </span>
                    </div>
                  </>
                )}

                <Button
                  onClick={handleAddToCart}
                  disabled={!canAddToCart}
                  className="w-full h-12 gradient-bg-primary"
                  size="lg"
                >
                  <ShoppingCart className="size-5 mr-2" />
                  Add to Cart - ₱{(currentPrice * quantity).toFixed(2)}
                </Button>

                {!canAddToCart && (
                  <Alert>
                    <Info className="size-4" />
                    <AlertDescription>
                      Please select all required options before adding to cart.
                    </AlertDescription>
                  </Alert>
                )}
              </div>
            </div>
          )}

          {isShirt && !isMoneyBouquet && (
            <div className="mt-10 pt-10 border-t">
              <ShirtPricingGuide compact={false} />
            </div>
          )}
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
