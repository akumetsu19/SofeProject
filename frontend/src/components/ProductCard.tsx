import { useState } from 'react';
import { Product } from '../lib/types';
import { Card, CardContent, CardFooter } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { ShoppingCart, Package, Plus, Minus, Award } from 'lucide-react';

interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product, quantity?: number) => void;
  onViewDetails: (product: Product) => void;
}

export function ProductCard({ product, onAddToCart, onViewDetails }: ProductCardProps) {
  const [quantity, setQuantity] = useState(1);
  const isMoneyBouquet = product.name === 'Money Bouquet';
  
  const handleAddToCart = () => {
    onAddToCart(product, quantity);
    setQuantity(1); // Reset quantity after adding
  };

  return (
    <Card className="overflow-hidden border-2 border-border bg-card group animate-fade-in hover:shadow-xl smooth-transition rounded-3xl flex flex-col h-full">
      <div className="aspect-square overflow-hidden bg-muted relative cursor-pointer" onClick={() => onViewDetails(product)}>
        <ImageWithFallback
          src={product.image}
          alt={product.name}
          className="size-full object-cover group-hover:scale-105 smooth-transition"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-foreground/50 to-transparent opacity-0 group-hover:opacity-100 smooth-transition pointer-events-none" />
        <Badge 
          variant={product.inStock ? 'default' : 'secondary'} 
          className="absolute top-3 right-3 gradient-bg-primary text-white border-0 shadow-lg rounded-full px-3"
        >
          {isMoneyBouquet ? `From ₱${product.price}` : `₱${product.price}`}
        </Badge>
        {product.soldCount && product.soldCount > 0 && (
          <Badge 
            variant="secondary" 
            className="absolute top-3 left-3 bg-card/90 text-foreground border border-border shadow-lg rounded-full px-3"
          >
            <Package className="size-3 mr-1" />
            {product.soldCount} sold
          </Badge>
        )}
      </div>
      <CardContent className="p-6 flex-grow">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1">
            <h3 className="mb-2 line-clamp-1 text-foreground group-hover:text-primary smooth-transition">
              {product.name}
            </h3>
            {product.brand && (
              <Badge variant="outline" className="mb-2 text-xs">
                {product.brand}
              </Badge>
            )}
            <p className="text-muted-foreground line-clamp-2">
              {product.description}
            </p>
          </div>
        </div>
      </CardContent>
      <CardFooter className="flex flex-col gap-3 p-6 pt-0 mt-auto">
        {/* Quantity Selector */}
        <div className="flex items-center justify-center gap-3 w-full">
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={(e: React.MouseEvent) => {
              e.stopPropagation();
              setQuantity(Math.max(1, quantity - 1));
            }}
            className="size-9 rounded-lg"
          >
            <Minus className="size-4" />
          </Button>
          <div className="w-16 text-center">
            <span className="text-lg text-foreground">{quantity}</span>
          </div>
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={(e: React.MouseEvent) => {
              e.stopPropagation();
              setQuantity(quantity + 1);
            }}
            className="size-9 rounded-lg"
          >
            <Plus className="size-4" />
          </Button>
        </div>
        
        {/* Add to Cart Button - Centered */}
        <Button
          onClick={handleAddToCart}
          className="w-full rounded-full gradient-bg-primary text-white border-0 shadow-md hover:shadow-lg smooth-transition"
          disabled={!product.inStock}
        >
          <ShoppingCart className="size-4 mr-2" />
          Add to Cart
        </Button>
      </CardFooter>
    </Card>
  );
}
