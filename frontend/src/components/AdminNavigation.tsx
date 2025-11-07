import { Button } from './ui/button';
import { LayoutDashboard, Package, Warehouse, BarChart3, Users } from 'lucide-react';

interface AdminNavigationProps {
  currentTab: 'dashboard' | 'products' | 'inventory' | 'reports' | 'users';
  onTabChange: (tab: 'dashboard' | 'products' | 'inventory' | 'reports' | 'users') => void;
}

export function AdminNavigation({ currentTab, onTabChange }: AdminNavigationProps) {
  return (
    <div className="border-b bg-card">
      <div className="container mx-auto px-4">
        <div className="flex gap-2 py-2 overflow-x-auto">
          <Button
            variant={currentTab === 'dashboard' ? 'default' : 'ghost'}
            onClick={() => onTabChange('dashboard')}
          >
            <LayoutDashboard className="size-4 mr-2" />
            Dashboard
          </Button>
          <Button
            variant={currentTab === 'products' ? 'default' : 'ghost'}
            onClick={() => onTabChange('products')}
          >
            <Package className="size-4 mr-2" />
            Products
          </Button>
          <Button
            variant={currentTab === 'inventory' ? 'default' : 'ghost'}
            onClick={() => onTabChange('inventory')}
          >
            <Warehouse className="size-4 mr-2" />
            Inventory
          </Button>
          <Button
            variant={currentTab === 'users' ? 'default' : 'ghost'}
            onClick={() => onTabChange('users')}
          >
            <Users className="size-4 mr-2" />
            Users
          </Button>
          <Button
            variant={currentTab === 'reports' ? 'default' : 'ghost'}
            onClick={() => onTabChange('reports')}
          >
            <BarChart3 className="size-4 mr-2" />
            Reports
          </Button>
        </div>
      </div>
    </div>
  );
}
