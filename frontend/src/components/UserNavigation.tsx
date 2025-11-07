import { Button } from './ui/button';
import { Home, ShoppingBag, Upload, Search, Image } from 'lucide-react';

interface UserNavigationProps {
  currentPage: 'home' | 'catalog' | 'ai-workspace' | 'custom-order' | 'track-order' | 'shop-details' | 'previous-works' | 'about-us' | 'profile';
  onPageChange: (page: 'home' | 'catalog' | 'ai-workspace' | 'custom-order' | 'track-order' | 'shop-details' | 'previous-works' | 'about-us' | 'profile') => void;
}

export function UserNavigation({ currentPage, onPageChange }: UserNavigationProps) {
  return (
    <div className="border-b glass-effect backdrop-blur-sm sticky top-[73px] z-40">
      <div className="container mx-auto px-4">
        <div className="flex gap-2 overflow-x-auto py-2 scrollbar-hide justify-center">
          <Button
            variant={currentPage === 'home' ? 'default' : 'ghost'}
            onClick={() => onPageChange('home')}
            size="sm"
            className={currentPage === 'home' ? 'gradient-bg-primary border-0' : ''}
          >
            <Home className="size-4 mr-2" />
            Home
          </Button>
          <Button
            variant={currentPage === 'catalog' ? 'default' : 'ghost'}
            onClick={() => onPageChange('catalog')}
            size="sm"
            className={currentPage === 'catalog' ? 'gradient-bg-primary border-0' : ''}
          >
            <ShoppingBag className="size-4 mr-2" />
            Products
          </Button>
          <Button
            variant={currentPage === 'previous-works' ? 'default' : 'ghost'}
            onClick={() => onPageChange('previous-works')}
            size="sm"
            className={currentPage === 'previous-works' ? 'gradient-bg-primary border-0' : ''}
          >
            <Image className="size-4 mr-2" />
            Our Works
          </Button>
          <Button
            variant={currentPage === 'custom-order' ? 'default' : 'ghost'}
            onClick={() => onPageChange('custom-order')}
            size="sm"
            className={currentPage === 'custom-order' ? 'gradient-bg-primary border-0' : ''}
          >
            <Upload className="size-4 mr-2" />
            Custom Order
          </Button>
          <Button
            variant={currentPage === 'track-order' ? 'default' : 'ghost'}
            onClick={() => onPageChange('track-order')}
            size="sm"
            className={currentPage === 'track-order' ? 'gradient-bg-primary border-0' : ''}
          >
            <Search className="size-4 mr-2" />
            Track Order
          </Button>
        </div>
      </div>
    </div>
  );
}
