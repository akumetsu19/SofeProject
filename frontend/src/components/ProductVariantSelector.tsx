import { Check } from 'lucide-react';
import { Card, CardContent } from './ui/card';

interface Variant {
  id: string;
  label: string;
  price?: number;
  description?: string;
}

interface ProductVariantSelectorProps {
  title: string;
  variants: Variant[];
  selectedId: string;
  onSelectVariant: (id: string) => void;
  compact?: boolean;
  showPrices?: boolean;
}

export function ProductVariantSelector({
  title,
  variants,
  selectedId,
  onSelectVariant,
  compact = false,
  showPrices = true,
}: ProductVariantSelectorProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-foreground">{title}</h3>
        <span className="text-sm text-muted-foreground">
          {variants.length} {variants.length === 1 ? 'option' : 'options'}
        </span>
      </div>

      <div className={`grid gap-3 ${compact ? 'grid-cols-2' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'}`}>
        {variants.map((variant) => {
          const isSelected = selectedId === variant.id;
          
          return (
            <Card
              key={variant.id}
              className={`cursor-pointer border-2 transition-all duration-200 hover:shadow-md ${
                isSelected
                  ? 'border-primary bg-primary/5 shadow-md'
                  : 'border-border hover:border-primary/50'
              }`}
              onClick={() => onSelectVariant(variant.id)}
            >
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <p className={`font-medium ${isSelected ? 'text-primary' : 'text-foreground'} line-clamp-2`}>
                        {variant.label}
                      </p>
                    </div>
                    {variant.description && (
                      <p className="text-xs text-muted-foreground line-clamp-1">
                        {variant.description}
                      </p>
                    )}
                    {showPrices && variant.price !== undefined && (
                      <p className={`mt-2 font-bold ${isSelected ? 'text-primary' : 'text-foreground'}`}>
                        ₱{variant.price.toFixed(2)}
                      </p>
                    )}
                  </div>
                  {isSelected && (
                    <div className="flex-shrink-0">
                      <div className="size-6 rounded-full bg-primary flex items-center justify-center">
                        <Check className="size-4 text-white" />
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
