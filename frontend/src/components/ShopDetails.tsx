import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { MapPin, Phone, Mail, Clock, Facebook, Instagram } from 'lucide-react';

export function ShopDetails() {
  return (
    <div className="container mx-auto px-4 py-12 animate-fade-in">
      <div className="text-center mb-12">
        <h2 className="mb-4 text-gradient">Visit Our Store</h2>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          Come see us in person or get in touch through any of these channels
        </p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Card className="card-elevated border-0">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="size-5 text-primary" />
              Location
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
              Pantingan<br />
              Pilar, Bataan<br />
              Philippines
            </p>
          </CardContent>
        </Card>

        <Card className="card-elevated border-0">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Phone className="size-5 text-primary" />
              Contact Number
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-2">
              Mobile: 0930 389 3057
            </p>
          </CardContent>
        </Card>

        <Card className="card-elevated border-0">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Mail className="size-5 text-primary" />
              Email Address
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
              craftyneth@gmail.com
            </p>
          </CardContent>
        </Card>

        <Card className="card-elevated border-0">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="size-5 text-primary" />
              Business Hours
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
              Daily<br />
              Monday - Sunday<br />
              8:00 AM - 5:00 PM
            </p>
          </CardContent>
        </Card>

        <Card className="card-elevated border-0">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Facebook className="size-5 text-primary" />
              Social Media
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <a 
              href="https://www.facebook.com/share/1FHRo8bVDs/" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-muted-foreground flex items-center gap-2 hover:text-primary smooth-transition"
            >
              <Facebook className="size-4" />
              Visit our Facebook Page
            </a>
          </CardContent>
        </Card>

        <Card className="card-elevated border-0 gradient-bg-primary text-white">
          <CardHeader>
            <CardTitle>Our Tagline</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-lg italic">
              "Crafting Your Vision, One Print at a Time"
            </p>
            <p className="text-sm mt-2 opacity-90">
              Quality prints and handmade treasures since 2020
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Map and Contact Section */}
      <div className="mt-12 grid md:grid-cols-2 gap-6">
        <Card className="card-elevated border-0 overflow-hidden">
          <CardContent className="p-0">
            <div className="aspect-video bg-muted flex items-center justify-center">
              <div className="text-center p-8">
                <MapPin className="size-16 mx-auto mb-4 text-primary" />
                <h3 className="mb-2">Visit Us</h3>
                <p className="text-muted-foreground">
                  Pantingan, Pilar, Bataan, Philippines
                </p>
                <Button variant="outline" className="mt-4">
                  Get Directions
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="card-elevated border-0">
          <CardContent className="p-6">
            <h3 className="mb-4">Contact Information</h3>
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <Phone className="size-5 text-primary flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Call or Text</p>
                  <a href="tel:09303893057" className="hover:text-primary smooth-transition">
                    0930 389 3057
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="size-5 text-primary flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Email Us</p>
                  <a href="mailto:craftyneth@gmail.com" className="hover:text-primary smooth-transition">
                    craftyneth@gmail.com
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Facebook className="size-5 text-primary flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Facebook</p>
                  <a 
                    href="https://www.facebook.com/share/1FHRo8bVDs/" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="hover:text-primary smooth-transition"
                  >
                    Visit our Facebook Page
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="size-5 text-primary flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Business Hours</p>
                  <p>Daily: Monday - Sunday</p>
                  <p>8:00 AM - 5:00 PM</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Store Information */}
      <div className="grid md:grid-cols-2 gap-6 mt-6">
        <Card className="card-elevated border-0">
          <CardContent className="p-6">
            <h3 className="mb-4">Store Policies</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>✓ All orders require 50% deposit</li>
              <li>✓ Full payment due upon pickup</li>
              <li>✓ Orders held for 7 days after notification</li>
              <li>✓ Proof approval required before printing</li>
              <li>✓ Rush orders available (+30% fee)</li>
            </ul>
          </CardContent>
        </Card>

        <Card className="card-elevated border-0">
          <CardContent className="p-6">
            <h3 className="mb-4">What to Bring</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>✓ Valid ID for pickup verification</li>
              <li>✓ Order confirmation number</li>
              <li>✓ Payment (cash or card)</li>
              <li>✓ USB drive if providing files in person</li>
              <li>✓ Reference samples (if applicable)</li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
