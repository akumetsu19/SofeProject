import { useState } from 'react';
import { Card, CardContent } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Mail, Check } from 'lucide-react';
import { toast } from 'sonner@2.0.3';

export function Newsletter() {
  const [email, setEmail] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    // Simulate newsletter subscription
    setIsSubmitted(true);
    toast.success('Successfully subscribed to our newsletter!', {
      description: 'Check your email for a welcome message.',
    });
    
    setTimeout(() => {
      setEmail('');
      setIsSubmitted(false);
    }, 3000);
  };

  return (
    <div className="bg-gradient-to-br from-primary/10 via-secondary/10 to-accent/10 py-16 animate-fade-in">
      <div className="container mx-auto px-4">
        <Card className="max-w-2xl mx-auto card-elevated border-0 overflow-hidden">
          <CardContent className="p-8 md:p-12 text-center">
            <div className="bg-primary/10 rounded-full size-16 mx-auto mb-6 flex items-center justify-center">
              <Mail className="size-8 text-primary" />
            </div>
            
            <h2 className="mb-4">Stay Updated with PrintCraft Studio</h2>
            <p className="text-muted-foreground mb-8 max-w-lg mx-auto">
              Subscribe to our newsletter for exclusive deals, new product launches, design tips, and special promotions delivered straight to your inbox.
            </p>

            {!isSubmitted ? (
              <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
                <Input
                  type="email"
                  placeholder="Enter your email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="flex-1"
                  required
                />
                <Button
                  type="submit"
                  className="gradient-bg-primary border-0 shadow-md hover:shadow-lg smooth-transition"
                >
                  <Mail className="size-4 mr-2" />
                  Subscribe
                </Button>
              </form>
            ) : (
              <div className="flex items-center justify-center gap-2 text-accent">
                <Check className="size-5" />
                <span>Thank you for subscribing!</span>
              </div>
            )}

            <p className="text-xs text-muted-foreground mt-6">
              We respect your privacy. Unsubscribe at any time. No spam, we promise!
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
