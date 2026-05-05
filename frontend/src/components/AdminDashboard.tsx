import { useEffect, useState } from "react";
import { Order, OrderStatus, Product, InventoryItem } from "../lib/types";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "./ui/card";
import { Button } from "./ui/button";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "./ui/tabs";
import { OrderStatusBadge } from "./OrderStatusBadge";
import {
  Check,
  X,
  Package,
  DollarSign,
  TrendingUp,
  ChevronLeft,
  ChevronRight,
  PackageX,
  AlertCircle,
  Plus,
  Edit,
  Trash2,
  AlertTriangle,
  ArrowUpDown,
} from "lucide-react";
import { Separator } from "./ui/separator";
import { Badge } from "./ui/badge";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "./ui/dialog";

const ORDERS_PER_PAGE = 5;

export function AdminDashboard() {
  const API_BASE = (import.meta as any).env?.VITE_API_BASE_URL || "http://localhost:5000/api";
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>("");
  const [activeTab, setActiveTab] = useState<string>("orders");
  
  // Inventory dialog states
  const [isInventoryDialogOpen, setIsInventoryDialogOpen] = useState(false);
  const [editingInventoryItem, setEditingInventoryItem] = useState<InventoryItem | null>(null);
  const [inventoryFormData, setInventoryFormData] = useState<Partial<InventoryItem>>({
    name: '',
    category: '',
    currentStock: 0,
    minStock: 10,
    unit: 'pieces',
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        // Fetch orders
        const ordersRes = await fetch(`${API_BASE}/orders`);
        if (!ordersRes.ok) throw new Error("Failed to fetch orders");
        const ordersData = await ordersRes.json();

        // Map backend orders to UI Order type
        const mappedOrders: Order[] = ordersData.map((o: any) => ({
          id: o._id || o.id,
          customerName: o.email ? String(o.email).split("@")[0] : "",
          customerEmail: o.email || "",
          createdAt: o.createdAt ? new Date(o.createdAt) : new Date(),
          items: Array.isArray(o.items)
            ? o.items.map((it: any) => ({
                productName: it.product?.name || "Product",
                size: it.variant || undefined,
                quantity: Number(it.quantity) || 0,
                price: Number(it.price) || 0,
              }))
            : [],
          total: Number(o.total) || 0,
          status: ((): OrderStatus => {
            const s = String(o.status || "pending");
            if (s === "processing") return "in-progress" as OrderStatus;
            if (s === "cancelled") return "canceled" as OrderStatus;
            return s as OrderStatus;
          })(),
          isCustomOrder: Boolean(o.isCustomOrder) || false,
        }));

        // Fetch products
        const productsRes = await fetch(`${API_BASE}/products`);
        if (!productsRes.ok) throw new Error("Failed to fetch products");
        const productsData = await productsRes.json();

        // Fetch inventory
        const inventoryRes = await fetch(`${API_BASE}/inventory`);
        if (!inventoryRes.ok) throw new Error("Failed to fetch inventory");
        const inventoryData = await inventoryRes.json();

        setOrders(mappedOrders);
        setProducts(productsData);
        setInventory(inventoryData);
      } catch (e: any) {
        setError(e?.message || "Error fetching data");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [API_BASE]);

  const onUpdateOrderStatus = async (orderId: string, status: OrderStatus) => {
    try {
      const backendStatus = status === "in-progress" ? "processing" : status === "canceled" ? "cancelled" : status;
      const res = await fetch(`${API_BASE}/orders/${orderId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: backendStatus }),
      });
      if (!res.ok) throw new Error("Failed to update order status");

      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status } : o))
      );
    } catch (e) {
      // Optionally surface er  ror to user via toast in parent context
      console.error(e);
    }
  };

  // Inventory management functions
  const handleOpenInventoryDialog = (item?: InventoryItem) => {
    if (item) {
      setEditingInventoryItem(item);
      setInventoryFormData(item);
    } else {
      setEditingInventoryItem(null);
      setInventoryFormData({
        name: '',
        category: '',
        currentStock: 0,
        minStock: 10,
        unit: 'pieces',
      });
    }
    setIsInventoryDialogOpen(true);
  };

  const handleInventorySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingInventoryItem) {
        // Update existing inventory item
        const res = await fetch(`${API_BASE}/inventory/${editingInventoryItem.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(inventoryFormData),
        });
        if (!res.ok) throw new Error("Failed to update inventory item");
        
        setInventory((prev) =>
          prev.map((item) =>
            item.id === editingInventoryItem.id ? { ...item, ...inventoryFormData } : item
          )
        );
      } else {
        // Add new inventory item
        const res = await fetch(`${API_BASE}/inventory`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(inventoryFormData),
        });
        if (!res.ok) throw new Error("Failed to add inventory item");
        
        const newItem = await res.json();
        setInventory((prev) => [...prev, newItem]);
      }
      
      setIsInventoryDialogOpen(false);
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteInventoryItem = async (id: string) => {
    try {
      const res = await fetch(`${API_BASE}/inventory/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete inventory item");
      
      setInventory((prev) => prev.filter((item) => item.id !== id));
    } catch (e) {
      console.error(e);
    }
  };

  // Sync inventory with products
  const syncInventoryWithProducts = () => {
    const syncedInventory: InventoryItem[] = products.map((product) => {
      const existingItem = inventory.find((item) => item.name === product.name);
      
      return {
        id: existingItem?.id || product.id,
        name: product.name,
        category: product.category,
        currentStock: existingItem?.currentStock || (product.inStock ? 50 : 0),
        minStock: existingItem?.minStock || 10,
        unit: existingItem?.unit || 'pieces',
      };
    });

    // Add any inventory items that don't have corresponding products
    const extraItems = inventory.filter(
      (item) => !products.some((product) => product.name === item.name)
    );

    setInventory([...syncedInventory, ...extraItems]);
  };
  const [statusFilter, setStatusFilter] = useState<
    OrderStatus | "all"
  >("all");
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    setCurrentPage(1);
  }, [statusFilter]);

  const filteredOrders = orders.filter(
    (order) =>
      statusFilter === "all" || order.status === statusFilter,
  );

  // Pagination
  const totalPages = Math.ceil(filteredOrders.length / ORDERS_PER_PAGE);
  const startIndex = (currentPage - 1) * ORDERS_PER_PAGE;
  const endIndex = startIndex + ORDERS_PER_PAGE;
  const paginatedOrders = filteredOrders.slice(startIndex, endIndex);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const stats = {
    totalRevenue: orders.reduce(
      (sum, order) => sum + order.total,
      0,
    ),
    totalOrders: orders.length,
    pendingOrders: orders.filter((o) => o.status === "pending")
      .length,
    completedOrders: orders.filter(
      (o) => o.status === "completed",
    ).length,
    lowStockItems: inventory.filter((item) => item.currentStock <= item.minStock).length,
    totalProducts: products.length,
    outOfStockItems: inventory.filter((item) => item.currentStock === 0).length,
  };

  return (
    <div className="container mx-auto px-4 py-8">
      {loading && (
        <div className="mb-4 text-sm text-muted-foreground">Loading orders…</div>
      )}
      {error && (
        <div className="mb-4 text-sm text-destructive">{error}</div>
      )}
      {/* Header with stronger emphasis */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Admin Dashboard</h1>
        <p className="text-muted-foreground">Manage orders and track your business performance</p>
      </div>

      {/* Enhanced Stats Grid with Varied Sizes */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {/* Large Featured Card - Total Revenue */}
        <Card className="lg:col-span-2 border-2 card-elevated gradient-bg-primary">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div>
                <CardDescription className="text-primary-foreground/80 mb-1">
                  Total Revenue
                </CardDescription>
                <CardTitle className="text-4xl font-bold text-primary-foreground">
                  ₱{stats.totalRevenue.toFixed(2)}
                </CardTitle>
              </div>
              <div className="p-4 bg-primary-foreground/20 rounded-xl">
                <span className="text-primary-foreground" style={{ fontSize: '2rem', lineHeight: 1 }}>₱</span>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 text-primary-foreground/80">
              <TrendingUp className="size-4" />
              <span className="text-sm">Total earnings from all orders</span>
            </div>
          </CardContent>
        </Card>

        {/* Products Stats Card */}
        <Card className="border-2 card-elevated hover:border-primary transition-colors">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between mb-2">
              <Package className="size-5 text-primary" />
              <Badge variant="secondary">{stats.totalProducts}</Badge>
            </div>
            <CardTitle className="text-lg">Total Products</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">Active products in catalog</p>
          </CardContent>
        </Card>

        {/* Low Stock Alert Card */}
        <Card className="border-2 card-elevated hover:border-destructive transition-colors bg-destructive/5">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between mb-2">
              <AlertTriangle className="size-5 text-destructive" />
              <Badge className="bg-destructive text-destructive-foreground">{stats.lowStockItems}</Badge>
            </div>
            <CardTitle className="text-lg text-destructive">Low Stock</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">Items need restocking</p>
          </CardContent>
        </Card>
      </div>

      {/* Additional Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <Card className="border-2 hover:border-primary transition-colors">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Total Orders</p>
                <p className="text-2xl font-bold text-primary">{stats.totalOrders}</p>
              </div>
              <Package className="size-6 text-primary" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-2 hover:border-accent transition-colors">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Pending</p>
                <p className="text-2xl font-bold text-accent-foreground">{stats.pendingOrders}</p>
              </div>
              <AlertCircle className="size-6 text-accent-foreground" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-2 hover:border-primary transition-colors">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Completed</p>
                <p className="text-2xl font-bold text-primary">{stats.completedOrders}</p>
              </div>
              <Check className="size-6 text-primary" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-2 hover:border-destructive transition-colors">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Out of Stock</p>
                <p className="text-2xl font-bold text-destructive">{stats.outOfStockItems}</p>
              </div>
              <X className="size-6 text-destructive" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Management Tabs */}
      <Card className="border-2">
        <CardHeader>
          <CardTitle className="text-2xl">Business Management</CardTitle>
          <CardDescription>Manage orders, inventory, and track your business performance</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="mb-6 grid grid-cols-2 w-full">
              <TabsTrigger value="orders">
                Orders
                <Badge variant="secondary" className="ml-2">{orders.length}</Badge>
              </TabsTrigger>
              <TabsTrigger value="inventory">
                Inventory
                <Badge variant="secondary" className="ml-2">{inventory.length}</Badge>
              </TabsTrigger>
            </TabsList>

            {/* Orders Tab */}
            <TabsContent value="orders" className="space-y-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold">Order Management</h3>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground">
                    {stats.pendingOrders} pending • {stats.completedOrders} completed
                  </span>
                </div>
              </div>
              
              <Tabs
                value={statusFilter}
                onValueChange={(v: string) => {
                  setStatusFilter(v as OrderStatus | "all");
                  setCurrentPage(1);
                }}
              >
                <TabsList className="mb-6 grid grid-cols-5 w-full">
                  <TabsTrigger value="all">
                    All
                    <Badge variant="secondary" className="ml-2">{orders.length}</Badge>
                  </TabsTrigger>
                  <TabsTrigger value="pending">
                    Pending
                    {stats.pendingOrders > 0 && (
                      <Badge className="ml-2 bg-accent text-accent-foreground">{stats.pendingOrders}</Badge>
                    )}
                  </TabsTrigger>
                  <TabsTrigger value="in-progress">
                    In Progress
                  </TabsTrigger>
                  <TabsTrigger value="completed">
                    Completed
                  </TabsTrigger>
                  <TabsTrigger value="canceled">
                    Canceled
                  </TabsTrigger>
                </TabsList>

                <TabsContent
                  value={statusFilter}
                  className="space-y-4"
                >
                  {filteredOrders.length === 0 ? (
                    <div className="text-center py-16">
                      <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-muted mb-4">
                        <PackageX className="size-8 text-muted-foreground" />
                      </div>
                      <h3 className="text-xl font-semibold mb-2">No Orders Found</h3>
                      <p className="text-muted-foreground max-w-sm mx-auto">
                        {statusFilter === "all" 
                          ? "There are no orders yet. Orders will appear here once customers start placing them."
                          : `No ${statusFilter} orders at the moment.`
                        }
                      </p>
                    </div>
                  ) : (
                    <>
                      {paginatedOrders.map((order) => (
                        <Card key={order.id} className="border-2 hover:border-primary/50 transition-colors">
                          <CardContent className="pt-6">
                            <div className="flex items-start justify-between mb-4">
                              <div className="flex-1">
                                <div className="flex items-center gap-3 mb-2">
                                  <h4 className="text-lg font-semibold">Order {order.id}</h4>
                                  {order.isCustomOrder && (
                                    <Badge variant="outline" className="bg-accent/20 text-accent-foreground border-accent">
                                      Custom Order
                                    </Badge>
                                  )}
                                  <OrderStatusBadge
                                    status={order.status}
                                  />
                                </div>
                                <div className="space-y-1">
                                  <p className="text-sm text-muted-foreground">
                                    <span className="font-medium text-foreground">{order.customerName}</span> • {order.customerEmail}
                                  </p>
                                  <p className="text-sm text-muted-foreground">
                                    {order.createdAt.toLocaleDateString('en-US', { 
                                      year: 'numeric', 
                                      month: 'long', 
                                      day: 'numeric' 
                                    })}
                                  </p>
                                </div>
                              </div>
                            </div>

                            <Separator className="my-4" />

                            <div className="space-y-2 mb-4">
                              {order.items.map((item, index) => (
                                <div
                                  key={index}
                                  className="flex justify-between items-center py-2 px-3 rounded-lg bg-muted/30"
                                >
                                  <span className="text-sm">
                                    <span className="font-medium">{item.productName}</span>
                                    {item.size && <span className="text-muted-foreground"> ({item.size})</span>}
                                    <span className="text-muted-foreground"> × {item.quantity}</span>
                                  </span>
                                  <span className="font-semibold">
                                    ₱{(item.price * item.quantity).toFixed(2)}
                                  </span>
                                </div>
                              ))}
                            </div>

                            <Separator className="my-4" />

                            <div className="flex items-center justify-between">
                              <div>
                                <p className="text-sm text-muted-foreground mb-1">Order Total</p>
                                <p className="text-2xl font-bold text-primary">₱{order.total.toFixed(2)}</p>
                              </div>

                              <div className="flex gap-2">
                                {order.status === "pending" && (
                                  <>
                                    <Button
                                      size="sm"
                                      className="gradient-bg-primary"
                                      onClick={() =>
                                        onUpdateOrderStatus(
                                          order.id,
                                          "in-progress",
                                        )
                                      }
                                    >
                                      <Check className="size-4 mr-2" />
                                      Accept Order
                                    </Button>
                                    <Button
                                      size="sm"
                                      variant="destructive"
                                      onClick={() =>
                                        onUpdateOrderStatus(
                                          order.id,
                                          "canceled",
                                        )
                                      }
                                    >
                                      <X className="size-4 mr-2" />
                                      Reject
                                    </Button>
                                  </>
                                )}
                                {order.status === "in-progress" && (
                                  <Button
                                    size="sm"
                                    className="gradient-bg-primary"
                                    onClick={() =>
                                      onUpdateOrderStatus(
                                        order.id,
                                        "completed",
                                      )
                                    }
                                  >
                                    <Check className="size-4 mr-2" />
                                    Mark Complete
                                  </Button>
                                )}
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}

                      {/* Enhanced Pagination */}
                      {totalPages > 1 && (
                        <div className="flex items-center justify-between pt-4">
                          <p className="text-sm text-muted-foreground">
                            Showing {startIndex + 1}-{Math.min(endIndex, filteredOrders.length)} of {filteredOrders.length} orders
                          </p>
                          <div className="flex items-center gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handlePageChange(currentPage - 1)}
                              disabled={currentPage === 1}
                            >
                              <ChevronLeft className="size-4 mr-1" />
                              Previous
                            </Button>
                            
                            <div className="flex items-center gap-1">
                              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                                <Button
                                  key={page}
                                  variant={currentPage === page ? "default" : "outline"}
                                  size="sm"
                                  onClick={() => handlePageChange(page)}
                                  className={currentPage === page ? "gradient-bg-primary" : ""}
                                >
                                  {page}
                                </Button>
                              ))}
                            </div>

                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handlePageChange(currentPage + 1)}
                              disabled={currentPage === totalPages}
                            >
                              Next
                              <ChevronRight className="size-4 ml-1" />
                            </Button>
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </TabsContent>
              </Tabs>
            </TabsContent>

            {/* Inventory Tab */}
            <TabsContent value="inventory" className="space-y-4">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-lg font-semibold">Inventory Management</h3>
                  <p className="text-sm text-muted-foreground">Track stock levels and manage inventory</p>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    onClick={syncInventoryWithProducts}
                    className="flex items-center gap-2"
                  >
                    <ArrowUpDown className="size-4" />
                    Sync with Products
                  </Button>
                  <Button onClick={() => handleOpenInventoryDialog()} className="gradient-bg-primary">
                    <Plus className="size-4 mr-2" />
                    Add Item
                  </Button>
                </div>
              </div>

              {inventory.length === 0 ? (
                <div className="text-center py-16">
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-muted mb-4">
                    <Package className="size-8 text-muted-foreground" />
                  </div>
                  <h3 className="text-xl font-semibold mb-2">No Inventory Items</h3>
                  <p className="text-muted-foreground max-w-sm mx-auto mb-6">
                    Start tracking your inventory by adding items or sync with existing products.
                  </p>
                  <div className="flex gap-2 justify-center">
                    <Button onClick={syncInventoryWithProducts} variant="outline">
                      <ArrowUpDown className="size-4 mr-2" />
                      Sync with Products
                    </Button>
                    <Button onClick={() => handleOpenInventoryDialog()} className="gradient-bg-primary">
                      <Plus className="size-4 mr-2" />
                      Add First Item
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  {inventory.map((item) => {
                    const isLowStock = item.currentStock <= item.minStock;
                    const isOutOfStock = item.currentStock === 0;
                    const stockPercentage = item.minStock > 0 ? (item.currentStock / item.minStock) * 100 : 100;
                    
                    return (
                      <Card key={item.id} className={`border-2 transition-colors ${
                        isOutOfStock ? 'border-destructive bg-destructive/5' : 
                        isLowStock ? 'border-orange-300 bg-orange-50 dark:bg-orange-950/20' : 
                        'hover:border-primary/50'
                      }`}>
                        <CardContent className="pt-6">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-3 mb-3">
                                <h4 className="text-lg font-semibold">{item.name}</h4>
                                <Badge variant="secondary" className="capitalize">
                                  {item.category}
                                </Badge>
                                {isOutOfStock && (
                                  <Badge variant="destructive">Out of Stock</Badge>
                                )}
                                {isLowStock && !isOutOfStock && (
                                  <Badge variant="outline" className="border-orange-300 text-orange-600">
                                    Low Stock
                                  </Badge>
                                )}
                              </div>
                              
                              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div>
                                  <p className="text-sm text-muted-foreground mb-1">Current Stock</p>
                                  <p className={`text-2xl font-bold ${
                                    isOutOfStock ? 'text-destructive' : 
                                    isLowStock ? 'text-orange-600' : 'text-primary'
                                  }`}>
                                    {item.currentStock} {item.unit}
                                  </p>
                                </div>
                                
                                <div>
                                  <p className="text-sm text-muted-foreground mb-1">Minimum Stock</p>
                                  <p className="text-lg font-semibold text-muted-foreground">
                                    {item.minStock} {item.unit}
                                  </p>
                                </div>
                                
                                <div>
                                  <p className="text-sm text-muted-foreground mb-1">Stock Status</p>
                                  <div className="flex items-center gap-2">
                                    <div className={`w-2 h-2 rounded-full ${
                                      isOutOfStock ? 'bg-destructive' : 
                                      isLowStock ? 'bg-orange-500' : 'bg-green-500'
                                    }`} />
                                    <span className="text-sm font-medium">
                                      {isOutOfStock ? 'Out of Stock' : 
                                       isLowStock ? 'Low Stock' : 'In Stock'}
                                    </span>
                                  </div>
                                </div>
                              </div>

                              {/* Stock Level Bar */}
                              <div className="mt-4">
                                <div className="flex items-center justify-between mb-1">
                                  <span className="text-xs text-muted-foreground">Stock Level</span>
                                  <span className="text-xs text-muted-foreground">
                                    {Math.round(stockPercentage)}% of minimum
                                  </span>
                                </div>
                                <div className="w-full bg-muted rounded-full h-2">
                                  <div 
                                    className={`h-2 rounded-full transition-all ${
                                      isOutOfStock ? 'bg-destructive' : 
                                      isLowStock ? 'bg-orange-500' : 'bg-green-500'
                                    }`}
                                    style={{ width: `${Math.min(stockPercentage, 100)}%` }}
                                  />
                                </div>
                              </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex gap-2 ml-4">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleOpenInventoryDialog(item)}
                                className="hover:bg-primary/10"
                              >
                                <Edit className="size-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleDeleteInventoryItem(item.id)}
                                className="hover:bg-destructive/10 hover:text-destructive"
                              >
                                <Trash2 className="size-4" />
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Inventory Add/Edit Dialog */}
      <Dialog open={isInventoryDialogOpen} onOpenChange={setIsInventoryDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editingInventoryItem ? 'Edit Inventory Item' : 'Add Inventory Item'}</DialogTitle>
            <DialogDescription>
              {editingInventoryItem ? 'Update inventory item details' : 'Add a new item to track inventory'}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleInventorySubmit}>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Item Name</Label>
                <Input
                  value={inventoryFormData.name}
                  onChange={(e) => setInventoryFormData({ ...inventoryFormData, name: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label>Category</Label>
                <Input
                  value={inventoryFormData.category}
                  onChange={(e) => setInventoryFormData({ ...inventoryFormData, category: e.target.value })}
                  placeholder="e.g., shirts, mugs, etc."
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Current Stock</Label>
                  <Input
                    type="number"
                    min="0"
                    value={inventoryFormData.currentStock || ''}
                    onChange={(e) => setInventoryFormData({ ...inventoryFormData, currentStock: parseInt(e.target.value) || 0 })}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label>Minimum Stock</Label>
                  <Input
                    type="number"
                    min="0"
                    value={inventoryFormData.minStock || ''}
                    onChange={(e) => setInventoryFormData({ ...inventoryFormData, minStock: parseInt(e.target.value) || 0 })}
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Unit</Label>
                <Input
                  value={inventoryFormData.unit}
                  onChange={(e) => setInventoryFormData({ ...inventoryFormData, unit: e.target.value })}
                  placeholder="e.g., pieces, boxes, kg"
                  required
                />
              </div>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsInventoryDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" className="gradient-bg-primary">
                {editingInventoryItem ? 'Update' : 'Add'} Item
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
