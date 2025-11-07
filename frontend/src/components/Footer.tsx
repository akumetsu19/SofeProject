import { Sparkles, MapPin, Phone, Mail, Facebook, Clock } from 'lucide-react';
import { Separator } from './ui/separator';

interface FooterProps {
  onNavigate?: (page: 'shop-details' | 'about-us') => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="bg-card border-t mt-16">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
          {/* Company Info */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Sparkles className="size-6 text-primary" />
              <h3>CraftyNeth</h3>
            </div>
            <p className="text-sm text-muted-foreground mb-4">
              Crafting your vision, one creation at a time. Quality printing services and handmade crochet since 2020.
            </p>
          </div>

          {/* Social Media Links */}
          <div>
            <h4 className="mb-4">Connect With Us</h4>
            <ul className="space-y-3">
              <li>
                <a
                  href="https://www.facebook.com/share/1FHRo8bVDs/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-muted-foreground hover:text-primary smooth-transition"
                >
                  <Facebook className="size-4" />
                  <span className="text-sm">Follow us on Facebook</span>
                </a>
              </li>
            </ul>
            <div className="mt-6 flex gap-3">
              <a
                href="https://www.facebook.com/share/1FHRo8bVDs/"
                target="_blank"
                rel="noopener noreferrer"
                className="bg-muted hover:bg-primary hover:text-white size-10 rounded-full flex items-center justify-center smooth-transition"
                title="Visit our Facebook page"
              >
                <Facebook className="size-5" />
              </a>
            </div>
          </div>

          {/* Shop Details */}
          <div>
            <h4 className="mb-4">Shop Details</h4>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-2 text-muted-foreground">
                <MapPin className="size-4 flex-shrink-0 mt-0.5 text-primary" />
                <span>Pantingan, Pilar, Bataan, Philippines</span>
              </li>
              <li className="flex items-center gap-2 text-muted-foreground">
                <Phone className="size-4 flex-shrink-0 text-primary" />
                <span>0930 389 3057</span>
              </li>
              <li className="flex items-center gap-2 text-muted-foreground">
                <Mail className="size-4 flex-shrink-0 text-primary" />
                <span>craftyneth@gmail.com</span>
              </li>
              <li className="flex items-start gap-2 text-muted-foreground">
                <Clock className="size-4 flex-shrink-0 mt-0.5 text-primary" />
                <div>
                  <p>Daily: 8:00 AM - 5:00 PM</p>
                  <p className="text-xs">Monday - Sunday</p>
                </div>
              </li>
            </ul>
            {onNavigate && (
              <button
                onClick={() => onNavigate('shop-details')}
                className="mt-4 text-sm text-primary hover:underline"
              >
                View Full Details →
              </button>
            )}
          </div>

          {/* About Us */}
          <div>
            <h4 className="mb-4">About Us</h4>
            <p className="text-sm text-muted-foreground mb-4">
              We are a passionate team dedicated to bringing creativity to life through quality printing and handcrafted crochet items. Every piece is made with love and attention to detail.
            </p>
            <div className="space-y-2 text-sm text-muted-foreground">
              <p>• Handmade with Care</p>
              <p>• Quality Materials</p>
              <p>• Custom Designs</p>
              <p>• Local Business</p>
            </div>
            {onNavigate && (
              <button
                onClick={() => onNavigate('about-us')}
                className="mt-4 text-sm text-primary hover:underline"
              >
                Learn More About Us →
              </button>
            )}
          </div>
        </div>

        <Separator className="my-8" />

        <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-muted-foreground">
          <p>© 2024 CraftyNeth. All rights reserved.</p>
          <div className="flex gap-6">
            <a href="#" className="hover:text-primary smooth-transition">
              Privacy Policy
            </a>
            <a href="#" className="hover:text-primary smooth-transition">
              Terms of Service
            </a>
            <a href="#" className="hover:text-primary smooth-transition">
              Refund Policy
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
