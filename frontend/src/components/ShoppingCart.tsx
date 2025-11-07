import { useState } from 'react';
import { OrderItem } from '../lib/types';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetClose } from './ui/sheet';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Separator } from './ui/separator';
import { Trash2, X, HelpCircle } from 'lucide-react';

interface ShoppingCartProps {
  open: boolean;
  onClose: () => void;
  items: OrderItem[];
  onUpdateQuantity: (index: number, quantity: number) => void;
  onRemoveItem: (index: number) => void;
  onCheckout: (customerInfo: { name: string; email: string; phone: string }) => void;
}

export function ShoppingCart({
  open,
  onClose,
  items,
  onUpdateQuantity,
  onRemoveItem,
  onCheckout,
}: ShoppingCartProps) {
  const [customerInfo, setCustomerInfo] = useState({
    email: '',
    phone: '',
  });
  const [errors, setErrors] = useState({
    email: '',
    phone: '',
  });

  const total = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  // Phone number validation (Philippine format)
  const validatePhone = (phone: string): boolean => {
    // Allow formats: 09XXXXXXXXX or +639XXXXXXXXX
    const phoneRegex = /^(09|\+639)\d{9}$/;
    return phoneRegex.test(phone.replace(/\s/g, ''));
  };

  // Email validation
  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleCheckout = () => {
    if (items.length === 0) return;
    
    // Reset errors
    const newErrors = { email: '', phone: '' };
    let hasError = false;

    // Validate email
    if (!customerInfo.email) {
      newErrors.email = 'Email is required';
      hasError = true;
    } else if (!validateEmail(customerInfo.email)) {
      newErrors.email = 'Please enter a valid email address';
      hasError = true;
    }

    // Validate phone
    if (!customerInfo.phone) {
      newErrors.phone = 'Phone number is required';
      hasError = true;
    } else if (!validatePhone(customerInfo.phone)) {
      newErrors.phone = 'Please enter a valid Philippine phone number (e.g., 09XXXXXXXXX)';
      hasError = true;
    }

    setErrors(newErrors);

    if (hasError) {
      return;
    }

    // Use a default name since we're no longer collecting it
    onCheckout({
      name: 'Customer', // Default value
      email: customerInfo.email,
      phone: customerInfo.phone,
    });
    setCustomerInfo({ email: '', phone: '' });
  };

  const handleQuantityChange = (index: number, value: string) => {
    const quantity = parseInt(value);
    if (!isNaN(quantity) && quantity > 0) {
      onUpdateQuantity(index, quantity);
    } else if (value === '') {
      // Allow empty for user to type new value, but will be set to 1 on blur
      return;
    }
  };

  const handleQuantityBlur = (index: number, value: string) => {
    const quantity = parseInt(value);
    if (isNaN(quantity) || quantity < 1) {
      onUpdateQuantity(index, 1);
    }
  };

  return (
    <Sheet open={open} onOpenChange={onClose}>
      <SheetContent className="w-full sm:max-w-lg p-0 flex flex-col bg-gradient-to-b from-[#fef8f3] to-[#f8ede3] dark:from-[#1a1614] dark:to-[#241e1c] text-[#3d2817] dark:text-[#f8ede3] border-l-2 border-[#e8d5c4] dark:border-[#3d342f]">
        <SheetHeader className="px-6 pt-6 pb-4 space-y-2 bg-gradient-to-br from-[#f8ede3] to-white dark:from-[#241e1c] dark:to-[#2d2420] border-b-2 border-[#e8d5c4] dark:border-[#3d342f]">
          <div className="flex items-center justify-between">
            <SheetTitle className="text-[#3d2817] dark:text-[#f8ede3]">
              Shopping Cart ({items.length})
            </SheetTitle>
            <SheetClose className="rounded-full opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-secondary">
              <X className="size-5 text-[#8b6f47] dark:text-[#c4a57b]" />
              <span className="sr-only">Close</span>
            </SheetClose>
          </div>
          <SheetDescription className="text-[#8b6f47] dark:text-[#a89178]">
            Review your items and proceed to checkout
          </SheetDescription>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-6 py-4">
          {items.length === 0 ? (
            <div className="text-center py-12 text-[#8b6f47] dark:text-[#a89178]">
              Your cart is empty
            </div>
          ) : (
            <div className="space-y-4">
              {items.map((item, index) => (
                <div key={index} className="bg-white dark:bg-[#2d2420] backdrop-blur-sm rounded-2xl p-4 border-2 border-[#e8d5c4] dark:border-[#3d342f] shadow-sm">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <h4 className="text-[#3d2817] dark:text-[#f8ede3] mb-1">{item.productName}</h4>
                      <p className="text-[#8b6f47] dark:text-[#c4a57b]">₱{item.price.toFixed(2)}</p>
                      {item.size && (
                        <p className="text-sm text-[#8b6f47] dark:text-[#a89178] mt-1">Size: {item.size}</p>
                      )}
                    </div>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => onRemoveItem(index)}
                      className="size-9 p-0 hover:bg-red-500/10 text-[#8b6f47] dark:text-[#a89178] hover:text-red-500 rounded-full"
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                  
                  {/* Editable Quantity Input */}
                  <div className="flex items-center gap-2">
                    <Label className="text-sm text-[#8b6f47] dark:text-[#a89178]">Qty:</Label>
                    <Input
                      type="number"
                      min="1"
                      value={item.quantity}
                      onChange={(e) => handleQuantityChange(index, e.target.value)}
                      onBlur={(e) => handleQuantityBlur(index, e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === '-' || e.key === 'e' || e.key === 'E') {
                          e.preventDefault();
                        }
                      }}
                      className="w-20 h-9 bg-[#fef8f3] dark:bg-[#1a1614] border-[#e8d5c4] dark:border-[#3d342f] text-[#3d2817] dark:text-[#f8ede3] rounded-xl text-center"
                    />
                    <span className="text-sm text-[#8b6f47] dark:text-[#a89178] ml-auto">
                      Subtotal: ₱{(item.price * item.quantity).toFixed(2)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="border-t-2 border-[#e8d5c4] dark:border-[#3d342f] px-6 py-6 space-y-4 bg-gradient-to-br from-[#f8ede3] to-white dark:from-[#241e1c] dark:to-[#2d2420]">
          <div className="flex justify-between">
            <span className="text-[#3d2817] dark:text-[#f8ede3]">Total:</span>
            <span className="text-[#3d2817] dark:text-[#f8ede3]">₱{total.toFixed(2)}</span>
          </div>

          <Separator className="bg-[#e8d5c4] dark:bg-[#3d342f]" />

          <div className="space-y-4">
            <div>
              <Label htmlFor="customer-email" className="text-[#3d2817] dark:text-[#f8ede3] text-sm mb-2 block">
                Email *
              </Label>
              <Input
                id="customer-email"
                type="email"
                placeholder="your@email.com"
                value={customerInfo.email}
                onChange={(e) => {
                  setCustomerInfo({ ...customerInfo, email: e.target.value });
                  if (errors.email) setErrors({ ...errors, email: '' });
                }}
                className={`bg-[#fef8f3] dark:bg-[#1a1614] border-[#e8d5c4] dark:border-[#3d342f] text-[#3d2817] dark:text-[#f8ede3] placeholder:text-[#a89178] rounded-xl ${
                  errors.email ? 'border-red-500' : ''
                }`}
              />
              {errors.email && (
                <p className="text-xs text-red-500 mt-1">{errors.email}</p>
              )}
            </div>
            <div>
              <Label htmlFor="customer-phone" className="text-[#3d2817] dark:text-[#f8ede3] text-sm mb-2 block">
                Phone Number *
              </Label>
              <Input
                id="customer-phone"
                type="tel"
                placeholder="09XX XXX XXXX"
                value={customerInfo.phone}
                onChange={(e) => {
                  setCustomerInfo({ ...customerInfo, phone: e.target.value });
                  if (errors.phone) setErrors({ ...errors, phone: '' });
                }}
                className={`bg-[#fef8f3] dark:bg-[#1a1614] border-[#e8d5c4] dark:border-[#3d342f] text-[#3d2817] dark:text-[#f8ede3] placeholder:text-[#a89178] rounded-xl ${
                  errors.phone ? 'border-red-500' : ''
                }`}
              />
              {errors.phone && (
                <p className="text-xs text-red-500 mt-1">{errors.phone}</p>
              )}
              <p className="text-xs text-[#8b6f47] dark:text-[#a89178] mt-1">
                Format: 09XXXXXXXXX or +639XXXXXXXXX
              </p>
            </div>
          </div>

          <div className="flex gap-2 pt-2">
            <Button
              onClick={handleCheckout}
              disabled={items.length === 0}
              className="flex-1 bg-gradient-to-r from-[#8b6f47] to-[#a68357] hover:from-[#6d5737] hover:to-[#8b6f47] text-white border-0 shadow-lg hover:shadow-xl transition-all py-6 rounded-xl disabled:opacity-50"
            >
              Proceed to Checkout
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="bg-white dark:bg-[#2d2420] border-[#e8d5c4] dark:border-[#3d342f] hover:bg-[#f8ede3] dark:hover:bg-[#241e1c] text-[#8b6f47] dark:text-[#c4a57b] size-14 rounded-xl"
            >
              <HelpCircle className="size-5" />
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
