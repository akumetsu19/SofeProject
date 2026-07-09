import { useState } from 'react';
import { OrderItem, Product } from '../lib/types';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from './ui/sheet';
import { Button } from './ui/button';
import { Separator } from './ui/separator';
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight, Package, X } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { motion, AnimatePresence } from 'motion/react';

interface CartSlideInProps {
  open: boolean;
  onClose: () => void;
  items: OrderItem[];
  onUpdateQuantity: (index: number, quantity: number) => void;
  onRemoveItem: (index: number) => void;
  onProceedToCheckout: () => void;
  suggestedProducts?: Product[];
  onAddSuggested?: (product: Product) => void;
  onNavigateToProducts?: () => void;
}

export function CartSlideIn({
  open,
  onClose,
  items,
  onUpdateQuantity,
  onRemoveItem,
  onProceedToCheckout,
  suggestedProducts = [],
  onAddSuggested,
  onNavigateToProducts,
}: CartSlideInProps) {
  const [removingIndex, setRemovingIndex] = useState<number | null>(null);
  const [editingQuantity, setEditingQuantity] = useState<{[key: number]: string}>({});
  const [expandedDetails, setExpandedDetails] = useState<{ [key: number]: boolean }>({});
  
  const subtotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const shipping: number = 0; // Free shipping or calculated
  const total: number = subtotal + shipping;

  const handleRemove = (index: number) => {
    setRemovingIndex(index);
    setTimeout(() => {
      onRemoveItem(index);
      setRemovingIndex(null);
    }, 300);
  };

  const handleProceedToCheckout = () => {
    if (items.length > 0) {
      onProceedToCheckout();
      onClose();
    }
  };

  return (
    <Sheet open={open} onOpenChange={onClose}>
      <SheetContent className="w-full sm:max-w-[480px] p-0 flex flex-col bg-[#fef8f3] dark:bg-[#1a1614] border-l-2 border-[#e8d5c4] dark:border-[#3d342f]">
        {/* Header */}
        <SheetHeader className="px-6 pt-6 pb-4 bg-gradient-to-br from-[#f8ede3] to-[#fef8f3] dark:from-[#241e1c] dark:to-[#1a1614] border-b border-[#e8d5c4] dark:border-[#3d342f]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-2xl bg-white dark:bg-[#2d2420] shadow-sm">
                <ShoppingBag className="size-5 text-[#8b6f47] dark:text-[#c4a57b]" />
              </div>
              <div>
                <SheetTitle className="text-[#3d2817] dark:text-[#f8ede3] mb-0.5">Shopping Cart</SheetTitle>
                <SheetDescription className="text-[#8b6f47] dark:text-[#a89178]">
                  {items.length} {items.length === 1 ? 'item' : 'items'}
                </SheetDescription>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="rounded-full hover:bg-[#e8d5c4]/50 dark:hover:bg-[#3d342f]"
            >
              <X className="size-4 text-[#8b6f47] dark:text-[#a89178]" />
            </Button>
          </div>
        </SheetHeader>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {items.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center py-16"
            >
              <div className="w-24 h-24 mx-auto mb-4 rounded-full bg-[#f8ede3] dark:bg-[#2d2420] flex items-center justify-center">
                <Package className="size-12 text-[#c4a57b] dark:text-[#8b6f47]" />
              </div>
              <h3 className="text-[#3d2817] dark:text-[#f8ede3] mb-2">Your cart is empty</h3>
              <p className="text-[#8b6f47] dark:text-[#a89178] mb-6">
                Add some handcrafted items to get started
              </p>
              <Button
                onClick={() => {
                  onNavigateToProducts?.();
                  onClose();
                }}
                className="bg-[#8b6f47] hover:bg-[#6d5737] text-white rounded-full px-6"
              >
                Browse Products
              </Button>
            </motion.div>
          ) : (
            <div className="space-y-3">
              <AnimatePresence mode="popLayout">
                {items.map((item, index) => (
                  <motion.div
                    key={`${item.productId}-${item.size || 'default'}-${index}`}
                    layout
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: removingIndex === index ? 0 : 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    transition={{ duration: 0.3 }}
                    className="bg-white dark:bg-[#2d2420] rounded-2xl p-4 shadow-sm border border-[#e8d5c4] dark:border-[#3d342f]"
                  >
                    <div className="flex gap-4">
                      {/* Product Image */}
                      <div className="w-20 h-20 rounded-xl overflow-hidden bg-[#f8ede3] dark:bg-[#1a1614] flex-shrink-0">
                        <ImageWithFallback
                          src={item.image || `https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=200&h=200&fit=crop`}
                          alt={item.productName}
                          className="size-full object-cover"
                        />
                      </div>

                      {/* Product Details */}
                      <div className="flex-1 min-w-0">
                        <h4 className="text-[#3d2817] dark:text-[#f8ede3] mb-0.5 truncate">
                          {item.productName}
                        </h4>
                        {item.description && (
                          <p className="text-xs text-[#a89178] dark:text-[#8b6f47] line-clamp-1 mb-1.5">
                            {item.description}
                          </p>
                        )}
                        <div className="flex flex-wrap gap-x-3 gap-y-0.5 text-xs text-[#8b6f47] dark:text-[#a89178] mb-1.5">
                          {item.size && (
                            <span>Size: {item.size}</span>
                          )}
                          {item.material && (
                            <span>Variant: {item.material}</span>
                          )}
                        </div>
                        <p className="text-xs text-[#a89178] dark:text-[#8b6f47]">
                          Unit: ₱{item.price.toFixed(2)}
                        </p>

                        {(item.customDesign || item.customNotes) && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() =>
                              setExpandedDetails((prev) => ({
                                ...prev,
                                [index]: !prev[index],
                              }))
                            }
                            className="h-auto px-0 py-1 text-xs text-[#8b6f47] dark:text-[#a89178] hover:bg-transparent"
                          >
                            {expandedDetails[index] ? 'Hide details' : 'View details'}
                          </Button>
                        )}

                        {expandedDetails[index] && (
                          <div className="mt-2 space-y-1">
                            {item.customDesign && (
                              <p className="text-xs text-[#8b6f47] dark:text-[#a89178]">
                                Design: {item.customDesign}
                              </p>
                            )}
                            {item.customNotes && (
                              <p className="text-xs text-[#8b6f47] dark:text-[#a89178]">
                                Notes: {item.customNotes}
                              </p>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Actions */}
                      <div className="flex flex-col items-end justify-between">
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => handleRemove(index)}
                          className="size-8 rounded-full hover:bg-red-50 dark:hover:bg-red-900/20 text-[#8b6f47] hover:text-red-600 dark:text-[#a89178] dark:hover:text-red-400"
                        >
                          <Trash2 className="size-4" />
                        </Button>

                        {/* Quantity Controls */}
                        <div className="flex flex-col items-end gap-1.5">
                          <div className="flex items-center gap-2 bg-[#f8ede3] dark:bg-[#1a1614] rounded-full px-3 py-1.5 border border-[#e8d5c4] dark:border-[#3d342f]">
                            <Button
                              size="icon"
                              variant="ghost"
                              onClick={() => onUpdateQuantity(index, Math.max(1, item.quantity - 1))}
                              className="size-6 p-0 rounded-full hover:bg-white dark:hover:bg-[#2d2420] text-[#8b6f47] dark:text-[#c4a57b]"
                            >
                              <Minus className="size-3" />
                            </Button>
                            <input
                              type="text"
                              inputMode="numeric"
                              value={editingQuantity[index] !== undefined ? editingQuantity[index] : item.quantity}
                              onFocus={(e) => {
                                e.target.select();
                                setEditingQuantity({...editingQuantity, [index]: item.quantity.toString()});
                              }}
                              onChange={(e) => {
                                const value = e.target.value;
                                // Allow empty string while typing
                                if (value === '') {
                                  setEditingQuantity({...editingQuantity, [index]: ''});
                                  return;
                                }
                                // Only allow numbers
                                if (/^\d+$/.test(value)) {
                                  const numValue = parseInt(value);
                                  if (numValue <= 999) {
                                    setEditingQuantity({...editingQuantity, [index]: value});
                                  }
                                }
                              }}
                              onBlur={(e) => {
                                const value = e.target.value;
                                // Update quantity when done editing
                                if (value === '' || parseInt(value) < 1) {
                                  onUpdateQuantity(index, 1);
                                } else {
                                  onUpdateQuantity(index, Math.min(999, parseInt(value)));
                                }
                                // Clear editing state
                                const newEditingQuantity = {...editingQuantity};
                                delete newEditingQuantity[index];
                                setEditingQuantity(newEditingQuantity);
                              }}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  e.currentTarget.blur();
                                }
                                // Prevent negative numbers and scientific notation
                                if (e.key === '-' || e.key === 'e' || e.key === 'E' || e.key === '+') {
                                  e.preventDefault();
                                }
                              }}
                              className="w-12 text-center text-[#3d2817] dark:text-[#f8ede3] bg-transparent border-0 focus:outline-none focus:ring-0"
                            />
                            <Button
                              size="icon"
                              variant="ghost"
                            onClick={() => onUpdateQuantity(index, item.quantity + 1)}
                            className="size-6 p-0 rounded-full hover:bg-white dark:hover:bg-[#2d2420] text-[#8b6f47] dark:text-[#c4a57b]"
                          >
                            <Plus className="size-3" />
                          </Button>
                        </div>
                          <p className="text-sm font-medium text-[#3d2817] dark:text-[#f8ede3]">
                            ₱{(item.price * item.quantity).toFixed(2)}
                          </p>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}

          {/* You Might Also Like */}
          {suggestedProducts.length > 0 && items.length > 0 && (
            <div className="mt-8">
              <h3 className="text-[#3d2817] dark:text-[#f8ede3] mb-3">You might also like</h3>
              <div className="space-y-3">
                {suggestedProducts.slice(0, 2).map((product) => (
                  <div
                    key={product.id}
                    className="bg-white dark:bg-[#2d2420] rounded-xl p-3 flex gap-3 border border-[#e8d5c4] dark:border-[#3d342f]"
                  >
                    <div className="w-16 h-16 rounded-lg overflow-hidden bg-[#f8ede3] dark:bg-[#1a1614] flex-shrink-0">
                      <ImageWithFallback
                        src={product.image}
                        alt={product.name}
                        className="size-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-sm text-[#3d2817] dark:text-[#f8ede3] truncate">
                        {product.name}
                      </h4>
                      <p className="text-[#8b6f47] dark:text-[#c4a57b]">₱{product.price}</p>
                    </div>
                    <Button
                      size="sm"
                      onClick={() => onAddSuggested?.(product)}
                      className="bg-[#8b6f47] hover:bg-[#6d5737] text-white rounded-full px-3 h-8"
                    >
                      <Plus className="size-3" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer with Summary */}
        {items.length > 0 && (
          <div className="border-t-2 border-[#e8d5c4] dark:border-[#3d342f] px-6 py-4 bg-gradient-to-br from-[#f8ede3] to-[#fef8f3] dark:from-[#241e1c] dark:to-[#1a1614]">
            {/* Price Breakdown */}
            <div className="space-y-2 mb-4">
              <div className="flex justify-between text-[#8b6f47] dark:text-[#a89178]">
                <span>Subtotal</span>
                <span>₱{subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-[#8b6f47] dark:text-[#a89178]">
                <span>Shipping</span>
                <span className="text-[#6b9b7b] dark:text-[#7fb89e]">
                  {shipping === 0 ? 'Free' : `₱${shipping.toFixed(2)}`}
                </span>
              </div>
              <Separator className="bg-[#e8d5c4] dark:bg-[#3d342f]" />
              <div className="flex justify-between text-[#3d2817] dark:text-[#f8ede3] pt-1">
                <span>Total</span>
                <span>₱{total.toFixed(2)}</span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => {
                  onNavigateToProducts?.();
                  onClose();
                }}
                className="flex-1 rounded-full border-2 border-[#e8d5c4] dark:border-[#3d342f] bg-transparent hover:bg-[#f8ede3] dark:hover:bg-[#2d2420] text-[#8b6f47] dark:text-[#c4a57b]"
              >
                Browse Products
              </Button>
              <Button
                onClick={handleProceedToCheckout}
                className="flex-1 rounded-full bg-gradient-to-r from-[#8b6f47] to-[#a68357] hover:from-[#6d5737] hover:to-[#8b6f47] text-white shadow-lg shadow-[#8b6f47]/20"
              >
                Checkout
                <ArrowRight className="size-4 ml-2" />
              </Button>
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
