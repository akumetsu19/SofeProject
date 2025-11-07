import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Sparkles, User, ShieldCheck, ArrowRight } from 'lucide-react';

interface WelcomePageProps {
  onContinue: (role: 'customer' | 'admin') => void;
}

export function WelcomePage({ onContinue }: WelcomePageProps) {
  const [selectedRole, setSelectedRole] = useState<'customer' | 'admin' | null>(null);

  // Secret admin shortcut: Ctrl+Shift+A
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && e.key === 'A') {
        e.preventDefault();
        setSelectedRole('admin');
        setTimeout(() => onContinue('admin'), 100);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onContinue]);

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-secondary/10 to-accent/10 animate-pulse" style={{ animationDuration: '8s' }} />
      
      <div className="w-full max-w-4xl relative z-10 animate-fade-in">
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-6">
            <Sparkles className="size-16 text-primary animate-float" />
          </div>
          <h1 className="mb-4 text-gradient text-4xl">Welcome to PrintCraft Studio</h1>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Your one-stop destination for custom printing and handmade crochet creations.
            Start exploring our amazing products and services!
          </p>
        </div>

        <div className="max-w-md mx-auto mb-8">
          <Card
            className={`cursor-pointer card-elevated border-2 smooth-transition ${
              selectedRole === 'customer'
                ? 'border-primary shadow-xl scale-105'
                : 'border-transparent hover:border-primary/50'
            }`}
            onClick={() => setSelectedRole('customer')}
          >
            <CardHeader className="text-center pb-4">
              <div className="bg-primary/10 rounded-full size-20 mx-auto mb-4 flex items-center justify-center group-hover:scale-110 smooth-transition">
                <User className="size-10 text-primary" />
              </div>
              <CardTitle className="text-2xl">Start Shopping</CardTitle>
              <CardDescription className="text-base mt-2">
                Browse products, create custom designs, and place orders
              </CardDescription>
            </CardHeader>
            <CardContent className="text-center space-y-2">
              <p className="text-sm text-muted-foreground">✓ Shop amazing products</p>
              <p className="text-sm text-muted-foreground">✓ AI-powered design tools</p>
              <p className="text-sm text-muted-foreground">✓ Track your orders</p>
              <p className="text-sm text-muted-foreground">✓ Custom order requests</p>
            </CardContent>
          </Card>

          {/* Hidden admin card - only shown when Ctrl+Shift+A is pressed */}
          {selectedRole === 'admin' && (
            <Card
              className="mt-6 cursor-pointer card-elevated border-2 border-secondary shadow-xl animate-pop"
            >
              <CardHeader className="text-center pb-4">
                <div className="bg-secondary/10 rounded-full size-20 mx-auto mb-4 flex items-center justify-center">
                  <ShieldCheck className="size-10 text-secondary" />
                </div>
                <CardTitle className="text-2xl">Admin Access</CardTitle>
                <CardDescription className="text-base mt-2">
                  Manage products, orders, inventory, and analytics
                </CardDescription>
              </CardHeader>
              <CardContent className="text-center space-y-2">
                <p className="text-sm text-muted-foreground">✓ Order management</p>
                <p className="text-sm text-muted-foreground">✓ Product control</p>
                <p className="text-sm text-muted-foreground">✓ Inventory tracking</p>
                <p className="text-sm text-muted-foreground">✓ Sales analytics</p>
              </CardContent>
            </Card>
          )}
        </div>

        <div className="text-center">
          <Button
            size="lg"
            disabled={!selectedRole}
            onClick={() => selectedRole && onContinue(selectedRole)}
            className="gradient-bg-primary border-0 shadow-lg hover:shadow-xl smooth-transition px-8 py-6 text-lg"
          >
            Continue as {selectedRole === 'customer' ? 'Customer' : selectedRole === 'admin' ? 'Admin' : '...'}
            <ArrowRight className="size-5 ml-2" />
          </Button>
        </div>

        {selectedRole === 'customer' && (
          <p className="text-center text-sm text-muted-foreground mt-6">
            Create an account or continue as a guest to start shopping
          </p>
        )}
      </div>
    </div>
  );
}
