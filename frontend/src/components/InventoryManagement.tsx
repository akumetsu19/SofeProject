import { useEffect, useState } from 'react';
import { InventoryItem } from '../lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { Progress } from './ui/progress';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { AlertTriangle, Plus, Minus, PackageOpen, TrendingDown } from 'lucide-react';
import { Alert, AlertDescription } from './ui/alert';

export function InventoryManagement() {
  const API_BASE = (import.meta as any).env?.VITE_API_BASE_URL || 'http://localhost:5000/api';
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');
  const [stockAmounts, setStockAmounts] = useState<Record<string, string>>({});
  const lowStockItems = inventory.filter(item => item.currentStock < item.minStock);

  const handleAmountChange = (itemId: string, value: string) => {
    // Only allow positive numbers
    if (value === '' || /^\d+$/.test(value)) {
      setStockAmounts(prev => ({ ...prev, [itemId]: value }));
    }
  };

  const handleAdd = async (itemId: string) => {
    const amount = parseInt(stockAmounts[itemId] || '0');
    if (amount > 0) {
      try {
        const res = await fetch(`${API_BASE}/inventory/${itemId}/stock`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ delta: amount }),
        });
        if (!res.ok) throw new Error('Failed to update stock');
        const updated = await res.json();
        setInventory(prev => prev.map(i => i.id === itemId ? { ...i, currentStock: updated.currentStock } : i));
        setStockAmounts(prev => ({ ...prev, [itemId]: '' }));
      } catch (e: any) {
        setError(e?.message || 'Failed to update stock');
      }
    }
  };

  const handleRemove = async (itemId: string, currentStock: number) => {
    const amount = parseInt(stockAmounts[itemId] || '0');
    if (amount > 0 && amount <= currentStock) {
      try {
        const res = await fetch(`${API_BASE}/inventory/${itemId}/stock`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ delta: -amount }),
        });
        if (!res.ok) throw new Error('Failed to update stock');
        const updated = await res.json();
        setInventory(prev => prev.map(i => i.id === itemId ? { ...i, currentStock: updated.currentStock } : i));
        setStockAmounts(prev => ({ ...prev, [itemId]: '' }));
      } catch (e: any) {
        setError(e?.message || 'Failed to update stock');
      }
    }
  };

  useEffect(() => {
    const fetchInventory = async () => {
      try {
        setLoading(true);
        const res = await fetch(`${API_BASE}/inventory`);
        if (!res.ok) throw new Error('Failed to fetch inventory');
        const data = await res.json();
        // Map backend shape to InventoryItem ({ id, name, category, unit, currentStock, minStock })
        const mapped: InventoryItem[] = (Array.isArray(data) ? data : []).map((it: any) => ({
          id: it._id || it.id,
          name: it.name,
          category: it.category,
          unit: it.unit,
          currentStock: Number(it.currentStock) || 0,
          minStock: Number(it.minStock) || 0,
        }));
        setInventory(mapped);
      } catch (e: any) {
        setError(e?.message || 'Error fetching inventory');
      } finally {
        setLoading(false);
      }
    };
    fetchInventory();
  }, [API_BASE]);

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Inventory Management</h1>
        <p className="text-muted-foreground">Track and manage your product stock levels</p>
      </div>

      {/* Loading / Error */}
      {loading && (
        <div className="mb-4 text-sm text-muted-foreground">Loading inventory…</div>
      )}
      {error && (
        <div className="mb-4 text-sm text-destructive">{error}</div>
      )}

      {/* Low Stock Alert */}
      {lowStockItems.length > 0 && (
        <Alert className="mb-6 border-2 border-destructive bg-destructive/5">
          <AlertTriangle className="size-5 text-destructive" />
          <AlertDescription className="ml-2">
            <strong className="font-semibold">{lowStockItems.length} item(s)</strong> are below minimum stock levels and need restocking
          </AlertDescription>
        </Alert>
      )}

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <Card className="border-2 card-elevated">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Total Items</p>
                <p className="text-3xl font-bold">{inventory.length}</p>
              </div>
              <PackageOpen className="size-8 text-primary" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-2 card-elevated bg-destructive/5 hover:border-destructive transition-colors">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Low Stock Items</p>
                <p className="text-3xl font-bold text-destructive">{lowStockItems.length}</p>
              </div>
              <TrendingDown className="size-8 text-destructive" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-2 card-elevated bg-primary/5 hover:border-primary transition-colors">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Well Stocked</p>
                <p className="text-3xl font-bold text-primary">{inventory.length - lowStockItems.length}</p>
              </div>
              <AlertTriangle className="size-8 text-primary opacity-50" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Inventory Items */}
      {inventory.length === 0 ? (
        <Card className="border-2">
          <CardContent className="py-16 text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-muted mb-4">
              <PackageOpen className="size-8 text-muted-foreground" />
            </div>
            <h3 className="text-xl font-semibold mb-2">No Inventory Items</h3>
            <p className="text-muted-foreground max-w-sm mx-auto">
              Your inventory is empty. Add products to start tracking stock levels.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {inventory.map(item => {
            const stockPercentage = (item.currentStock / item.minStock) * 100;
            const isLowStock = item.currentStock < item.minStock;
            const isCritical = item.currentStock < item.minStock * 0.5;

            return (
              <Card key={item.id} className={`border-2 transition-all ${isLowStock ? 'border-destructive/30 bg-destructive/5' : 'hover:border-primary/50'}`}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <CardTitle className="text-xl">{item.name}</CardTitle>
                        {isCritical ? (
                          <Badge variant="destructive" className="gap-1">
                            <AlertTriangle className="size-3" />
                            Critical
                          </Badge>
                        ) : isLowStock ? (
                          <Badge variant="destructive" className="bg-orange-500 hover:bg-orange-600 gap-1">
                            <AlertTriangle className="size-3" />
                            Low Stock
                          </Badge>
                        ) : (
                          <Badge className="bg-primary text-primary-foreground">
                            In Stock
                          </Badge>
                        )}
                      </div>
                      <CardDescription className="capitalize">{item.category}</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Stock Information */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="space-y-2">
                      <div className="flex items-baseline gap-3">
                        <div>
                          <p className="text-sm text-muted-foreground mb-1">Current Stock</p>
                          <p className={`text-3xl font-bold ${isLowStock ? 'text-destructive' : 'text-primary'}`}>
                            {item.currentStock}
                          </p>
                          <p className="text-sm text-muted-foreground">{item.unit}</p>
                        </div>
                        <div className="ml-4">
                          <p className="text-sm text-muted-foreground mb-1">Min Stock</p>
                          <p className="text-2xl font-semibold">
                            {item.minStock}
                          </p>
                          <p className="text-sm text-muted-foreground">{item.unit}</p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="md:col-span-2 space-y-2">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-medium">Stock Level</p>
                        <p className="text-sm font-semibold">
                          {Math.min(Math.round(stockPercentage), 100)}%
                        </p>
                      </div>
                      <Progress 
                        value={Math.min(stockPercentage, 100)} 
                        className={`h-3 ${
                          isCritical 
                            ? '[&>div]:bg-destructive' 
                            : isLowStock 
                              ? '[&>div]:bg-orange-500' 
                              : '[&>div]:bg-primary'
                        }`}
                      />
                      <p className="text-xs text-muted-foreground">
                        {isLowStock 
                          ? `Need ${item.minStock - item.currentStock} more ${item.unit} to reach minimum stock`
                          : `${item.currentStock - item.minStock} ${item.unit} above minimum`
                        }
                      </p>
                    </div>
                  </div>

                  {/* Stock Controls */}
                  <div className="flex gap-2 items-center pt-4 border-t">
                    <Input
                      type="number"
                      min="1"
                      placeholder="Quantity"
                      value={stockAmounts[item.id] || ''}
                      onChange={(e) => handleAmountChange(item.id, e.target.value)}
                      className="w-32"
                    />
                    <Button
                      onClick={() => handleAdd(item.id)}
                      disabled={!stockAmounts[item.id] || parseInt(stockAmounts[item.id]) <= 0}
                      className="gradient-bg-primary"
                    >
                      <Plus className="size-4 mr-2" />
                      Add Stock
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => handleRemove(item.id, item.currentStock)}
                      disabled={!stockAmounts[item.id] || parseInt(stockAmounts[item.id]) <= 0 || parseInt(stockAmounts[item.id]) > item.currentStock}
                    >
                      <Minus className="size-4 mr-2" />
                      Remove Stock
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
