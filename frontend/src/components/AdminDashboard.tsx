import { useEffect, useState } from "react";
import { toast } from "sonner";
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
  Banknote,
  Smartphone,
  Search,
  Save,
  Pencil,
} from "lucide-react";
import { Separator } from "./ui/separator";
import { Badge } from "./ui/badge";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "./ui/dialog";
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "./ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";

const ORDERS_PER_PAGE = 10;

export function AdminDashboard() {
  const API_BASE = (import.meta as any).env?.VITE_API_BASE_URL || "http://localhost:5000/api";
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>("");
  const [activeTab, setActiveTab] = useState<string>("orders");
  const [customOrderPrices, setCustomOrderPrices] = useState<Record<string, string>>({});
  const [settingPriceId, setSettingPriceId] = useState<string | null>(null);
  const [updatingStatusId, setUpdatingStatusId] = useState<string | null>(null);
  const [rejectDialogOrder, setRejectDialogOrder] = useState<Order | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [orderTypeFilter, setOrderTypeFilter] = useState<"all" | "standard" | "custom">("all");
  const [editingPriceId, setEditingPriceId] = useState<string | null>(null);

  const [stockAdjustments, setStockAdjustments] = useState<Record<string, string>>({});
  const [updatingStockId, setUpdatingStockId] = useState<string | null>(null);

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
                productName: it.product?.name || it.productName || "Product",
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
          paymentMethod: o.paymentMethod || undefined,
          gcashRefNumber: o.gcashRefNumber || undefined,
          gcashRegisteredName: o.gcashRegisteredName || undefined,
          gcashProofImage: o.gcashProofImage || undefined,
        }));

        // Fetch custom orders
        let customOrders: Order[] = [];
        try {
          const customRes = await fetch(`${API_BASE}/custom-orders`);
          if (customRes.ok) {
            const customData = await customRes.json();
            customOrders = customData.map((o: any) => {
              const qty = Number(o.quantity) || 1;
              const price = Number(o.pricePerPiece) || 0;
              const computedTotal = Number(o.total) || price * qty;
              return {
                id: o._id || o.id || `CO-${Date.now()}`,
                customerName: o.userId?.userName || o.userId || "Custom Order",
                customerEmail: o.userId?.email || "",
                customerPhone: o.userId?.phone || "",
                createdAt: o.createdAt ? new Date(o.createdAt) : new Date(),
                items: [
                  {
                    productName: o.requestDetails || "Custom Order",
                    quantity: qty,
                    price: price,
                    customNotes: o.aiPrompt || undefined,
                  },
                ],
                total: computedTotal,
                status: ((): OrderStatus => {
                  const s = String(o.status || "pending");
                  if (s === "in_production") return "in-progress" as OrderStatus;
                  if (s === "cancelled") return "canceled" as OrderStatus;
                  return s as OrderStatus;
                })(),
                pickupInStore: true,
                isCustomOrder: true,
                paymentMethod: o.paymentMethod || undefined,
                gcashRefNumber: o.gcashRefNumber || undefined,
                gcashRegisteredName: o.gcashRegisteredName || undefined,
                gcashProofImage: o.gcashProofImage || undefined,
                pricePerPiece: price,
                customQuantity: qty,
              };
            });
          }
        } catch {
          // Custom orders fetch failed, continue without them
        }

        const allOrders = [...mappedOrders, ...customOrders];

        // Fetch products
        const productsRes = await fetch(`${API_BASE}/products`);
        if (!productsRes.ok) throw new Error("Failed to fetch products");
        const productsData = await productsRes.json();

        // Fetch inventory
        const inventoryRes = await fetch(`${API_BASE}/inventory`);
        if (!inventoryRes.ok) throw new Error("Failed to fetch inventory");
        const inventoryData = await inventoryRes.json();

        setOrders(allOrders);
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
    const order = orders.find((o) => o.id === orderId);
    if (!order) return;

    setUpdatingStatusId(orderId);
    try {
      if (order.isCustomOrder) {
        const backendStatus =
          status === "in-progress" ? "in_production" :
          status === "completed" ? "delivered" :
          status === "canceled" ? "cancelled" :
          status;
        const res = await fetch(`${API_BASE}/custom-orders/${orderId}/status`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: backendStatus }),
        });
        if (!res.ok) throw new Error("Failed to update custom order status");
        setOrders((prev) =>
          prev.map((o) => (o.id === orderId ? { ...o, status } : o))
        );
        toast.success("Custom order updated", {
          description: `Status changed to ${status}`,
        });
        return;
      }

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
      toast.success("Order updated", {
        description: `Status changed to ${status}`,
      });
    } catch (e: any) {
      toast.error("Failed to update order", {
        description: e?.message || "Please try again",
      });
    } finally {
      setUpdatingStatusId(null);
    }
  };

  const onSetCustomOrderPrice = async (orderId: string, pricePerPiece: number) => {
    setSettingPriceId(orderId);
    try {
      const res = await fetch(`${API_BASE}/custom-orders/${orderId}/price`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pricePerPiece }),
      });
      if (!res.ok) throw new Error("Failed to set custom order price");

      const updated = await res.json();
      const qty = Number(updated.quantity) || 1;
      const price = Number(updated.pricePerPiece) || 0;
      const total = Number(updated.total) || price * qty;

      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId
            ? {
                ...o,
                status: "quoted",
                pricePerPiece: price,
                customQuantity: qty,
                total,
                items: o.items.map((it) => ({
                  ...it,
                  quantity: qty,
                  price,
                })),
              }
            : o
        )
      );

      toast.success("Price set successfully", {
        description: `Quoted ₱${price.toFixed(2)} per piece (₱${total.toFixed(2)} total for ${qty} pc${qty > 1 ? 's' : ''})`,
      });

      // Clear the price input for this order
      setCustomOrderPrices((prev) => {
        const next = { ...prev };
        delete next[orderId];
        return next;
      });
    } catch (e: any) {
      toast.error("Failed to set price", {
        description: e?.message || "Please try again",
      });
    } finally {
      setSettingPriceId(null);
    }
  };

  const onAdjustStock = async (itemId: string, delta: number) => {
    if (!Number.isFinite(delta) || delta === 0) return;
    setUpdatingStockId(itemId);
    try {
      const res = await fetch(`${API_BASE}/inventory/${itemId}/stock`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ delta }),
      });
      if (!res.ok) throw new Error("Failed to update stock");

      const updated = await res.json();
      setInventory((prev) =>
        prev.map((it) =>
          it.id === itemId ? { ...it, currentStock: Number(updated.currentStock) || 0 } : it
        )
      );

      toast.success("Stock updated", {
        description: `${delta > 0 ? "Added" : "Removed"} ${Math.abs(delta)} stock`,
      });
    } catch (e: any) {
      toast.error("Failed to update stock", {
        description: e?.message || "Please try again",
      });
    } finally {
      setUpdatingStockId(null);
      setStockAdjustments((prev) => {
        const next = { ...prev };
        delete next[itemId];
        return next;
      });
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
  }, [statusFilter, orderTypeFilter, searchQuery]);

  const filteredOrders = orders.filter((order) => {
    // Status filter
    if (statusFilter !== "all") {
      if (statusFilter === "pending") {
        if (!(order.status === "pending" || order.status === "quoted" || order.status === "confirmed")) return false;
      } else if (statusFilter === "in-progress") {
        if (!(order.status === "in-progress" || order.status === "ready")) return false;
      } else if (order.status !== statusFilter) {
        return false;
      }
    }

    // Order type filter
    if (orderTypeFilter !== "all") {
      if (orderTypeFilter === "custom" && !order.isCustomOrder) return false;
      if (orderTypeFilter === "standard" && order.isCustomOrder) return false;
    }

    // Search filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchesId = order.id.toLowerCase().includes(q);
      const matchesCustomer = order.customerName.toLowerCase().includes(q);
      const matchesEmail = order.customerEmail.toLowerCase().includes(q);
      const matchesProduct = order.items.some((it) => it.productName.toLowerCase().includes(q));
      if (!matchesId && !matchesCustomer && !matchesEmail && !matchesProduct) return false;
    }

    return true;
  });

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
    pendingOrders: orders.filter((o) =>
      o.status === "pending" || o.status === "quoted" || o.status === "confirmed" || o.status === "in-progress" || o.status === "ready"
    ).length,
    completedOrders: orders.filter(
      (o) => o.status === "completed" || o.status === "canceled",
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
              {/* Filter Bar */}
              <div className="flex flex-col sm:flex-row gap-3 mb-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                  <Input
                    placeholder="Search by Order ID, customer, email, or product..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 h-10"
                  />
                </div>
                <div className="flex gap-2">
                  <Select
                    value={statusFilter}
                    onValueChange={(v: string) => setStatusFilter(v as OrderStatus | "all")}
                  >
                    <SelectTrigger className="w-[160px] h-10">
                      <SelectValue placeholder="Filter by Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Statuses</SelectItem>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="quoted">Quoted</SelectItem>
                      <SelectItem value="confirmed">Confirmed</SelectItem>
                      <SelectItem value="in-progress">In Production</SelectItem>
                      <SelectItem value="ready">Ready</SelectItem>
                      <SelectItem value="completed">Delivered</SelectItem>
                      <SelectItem value="canceled">Canceled</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select
                    value={orderTypeFilter}
                    onValueChange={(v: string) => setOrderTypeFilter(v as "all" | "standard" | "custom")}
                  >
                    <SelectTrigger className="w-[150px] h-10">
                      <SelectValue placeholder="Order Type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Types</SelectItem>
                      <SelectItem value="standard">Standard</SelectItem>
                      <SelectItem value="custom">Custom Order</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Stats summary */}
              <div className="flex items-center justify-between text-sm text-muted-foreground mb-2">
                <span>
                  Showing {filteredOrders.length > 0 ? startIndex + 1 : 0}-{Math.min(endIndex, filteredOrders.length)} of {filteredOrders.length} orders
                </span>
                <span>
                  {stats.pendingOrders} active • {stats.completedOrders} completed/canceled
                </span>
              </div>

              {/* Orders Table */}
              {filteredOrders.length === 0 ? (
                <div className="text-center py-16 border rounded-xl bg-muted/20">
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-muted mb-4">
                    <PackageX className="size-8 text-muted-foreground" />
                  </div>
                  <h3 className="text-xl font-semibold mb-2">No Orders Found</h3>
                  <p className="text-muted-foreground max-w-sm mx-auto">
                    {searchQuery || orderTypeFilter !== "all" || statusFilter !== "all"
                      ? "Try adjusting your search or filters."
                      : "There are no orders yet. Orders will appear here once customers start placing them."}
                  </p>
                </div>
              ) : (
                <div className="border rounded-xl overflow-hidden bg-card">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-muted/50 hover:bg-muted/50">
                        <TableHead className="w-[120px]">Order ID</TableHead>
                        <TableHead>Customer</TableHead>
                        <TableHead>Product</TableHead>
                        <TableHead className="w-[90px]">Type</TableHead>
                        <TableHead className="w-[70px] text-right">Qty</TableHead>
                        <TableHead className="w-[110px] text-right">Price/PC</TableHead>
                        <TableHead className="w-[110px] text-right">Total</TableHead>
                        <TableHead className="w-[110px]">Date</TableHead>
                        <TableHead className="w-[130px]">Status</TableHead>
                        <TableHead className="w-[140px] text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {paginatedOrders.map((order) => {
                        const primaryItem = order.items[0];
                        const productNames = order.items.map((it) => it.productName).join(", ");
                        const totalQty = order.items.reduce((sum, it) => sum + it.quantity, 0);
                        const isPendingCustom = order.isCustomOrder && order.status === "pending";
                        const isEditingPrice = editingPriceId === order.id;

                        return (
                          <TableRow key={order.id} className="group">
                            <TableCell className="font-mono text-xs">
                              {order.id.slice(0, 8)}...
                            </TableCell>
                            <TableCell>
                              <div className="flex flex-col">
                                <span className="font-medium text-sm">{order.customerName}</span>
                                <span className="text-xs text-muted-foreground">{order.customerEmail}</span>
                              </div>
                            </TableCell>
                            <TableCell>
                              <span className="text-sm max-w-[200px] truncate block" title={productNames}>
                                {productNames}
                              </span>
                              {order.items.length > 1 && (
                                <span className="text-xs text-muted-foreground">+{order.items.length - 1} more</span>
                              )}
                            </TableCell>
                            <TableCell>
                              {order.isCustomOrder ? (
                                <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200 text-xs">
                                  Custom
                                </Badge>
                              ) : (
                                <Badge variant="secondary" className="text-xs">Standard</Badge>
                              )}
                            </TableCell>
                            <TableCell className="text-right text-sm">
                              {order.customQuantity || totalQty}
                            </TableCell>
                            <TableCell className="text-right">
                              {isPendingCustom ? (
                                isEditingPrice ? (
                                  <div className="flex items-center justify-end gap-1">
                                    <Input
                                      type="number"
                                      min={0}
                                      step={0.01}
                                      autoFocus
                                      value={customOrderPrices[order.id] || ''}
                                      onChange={(e) =>
                                        setCustomOrderPrices((prev) => ({
                                          ...prev,
                                          [order.id]: e.target.value,
                                        }))
                                      }
                                      onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                          const price = Number(customOrderPrices[order.id]);
                                          if (price > 0) {
                                            onSetCustomOrderPrice(order.id, price);
                                            setEditingPriceId(null);
                                          }
                                        }
                                        if (e.key === 'Escape') {
                                          setEditingPriceId(null);
                                        }
                                      }}
                                      className="w-20 h-7 text-sm px-1 py-0 text-right"
                                    />
                                    <Button
                                      size="icon"
                                      variant="ghost"
                                      className="size-6"
                                      disabled={settingPriceId === order.id || !customOrderPrices[order.id] || Number(customOrderPrices[order.id]) <= 0}
                                      onClick={() => {
                                        const price = Number(customOrderPrices[order.id]);
                                        if (price > 0) {
                                          onSetCustomOrderPrice(order.id, price);
                                          setEditingPriceId(null);
                                        }
                                      }}
                                    >
                                      {settingPriceId === order.id ? (
                                        <span className="size-3 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
                                      ) : (
                                        <Save className="size-3" />
                                      )}
                                    </Button>
                                  </div>
                                ) : (
                                  <button
                                    onClick={() => {
                                      setEditingPriceId(order.id);
                                      setCustomOrderPrices((prev) => ({
                                        ...prev,
                                        [order.id]: order.pricePerPiece?.toString() || '',
                                      }));
                                    }}
                                    className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors"
                                  >
                                    <Pencil className="size-3" />
                                    ₱0.00
                                  </button>
                                )
                              ) : (
                                <span className="text-sm">
                                  ₱{(order.pricePerPiece || primaryItem?.price || 0).toFixed(2)}
                                </span>
                              )}
                            </TableCell>
                            <TableCell className="text-right font-medium text-sm">
                              ₱{order.total.toFixed(2)}
                            </TableCell>
                            <TableCell className="text-xs text-muted-foreground">
                              {order.createdAt.toLocaleDateString('en-US', {
                                month: 'short',
                                day: 'numeric',
                                year: 'numeric',
                              })}
                            </TableCell>
                            <TableCell>
                              <Select
                                value={order.status}
                                onValueChange={(v: string) => onUpdateOrderStatus(order.id, v as OrderStatus)}
                                disabled={updatingStatusId === order.id}
                              >
                                <SelectTrigger className="h-7 text-xs w-full px-2">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="pending">Pending</SelectItem>
                                  <SelectItem value="quoted">Quoted</SelectItem>
                                  <SelectItem value="confirmed">Confirmed</SelectItem>
                                  <SelectItem value="in-progress">In Production</SelectItem>
                                  <SelectItem value="ready">Ready</SelectItem>
                                  <SelectItem value="completed">Delivered</SelectItem>
                                  <SelectItem value="canceled">Canceled</SelectItem>
                                </SelectContent>
                              </Select>
                            </TableCell>
                            <TableCell className="text-right">
                              <div className="flex items-center justify-end gap-1">
                                {order.status !== "canceled" && order.status !== "completed" && (
                                  <Button
                                    size="icon"
                                    variant="ghost"
                                    className="size-7 text-destructive hover:text-destructive hover:bg-destructive/10"
                                    disabled={updatingStatusId === order.id}
                                    onClick={() => setRejectDialogOrder(order)}
                                    title={order.isCustomOrder ? "Reject" : "Cancel"}
                                  >
                                    <X className="size-3.5" />
                                  </Button>
                                )}
                                {order.paymentMethod === 'gcash' && (
                                  <Badge variant="outline" className="text-[10px] px-1 py-0 h-5">
                                    GCash
                                  </Badge>
                                )}
                              </div>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>

                  {/* Pagination */}
                  {totalPages > 1 && (
                    <div className="flex items-center justify-between px-4 py-3 border-t bg-muted/20">
                      <p className="text-sm text-muted-foreground">
                        Page {currentPage} of {totalPages}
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
                </div>
              )}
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
                      <Card key={item.id || `${item.name}-${item.category}`} className={`border-2 transition-colors ${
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

                              {/* Stock Adjust */}
                              <div className="mt-4 flex flex-col sm:flex-row sm:items-center gap-2">
                                <Input
                                  type="number"
                                  min={1}
                                  step={1}
                                  value={stockAdjustments[item.id] || ''}
                                  onChange={(e) =>
                                    setStockAdjustments((prev) => ({
                                      ...prev,
                                      [item.id]: e.target.value,
                                    }))
                                  }
                                  placeholder="Qty"
                                  className="w-24 h-9"
                                  disabled={updatingStockId === item.id}
                                />
                                <div className="flex gap-2">
                                  <Button
                                    size="sm"
                                    className="gradient-bg-primary"
                                    disabled={
                                      updatingStockId === item.id ||
                                      !stockAdjustments[item.id] ||
                                      Number(stockAdjustments[item.id]) <= 0
                                    }
                                    onClick={() => onAdjustStock(item.id, Math.floor(Number(stockAdjustments[item.id])))}
                                  >
                                    <Plus className="size-4 mr-2" />
                                    Add Stock
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    disabled={
                                      updatingStockId === item.id ||
                                      !stockAdjustments[item.id] ||
                                      Number(stockAdjustments[item.id]) <= 0
                                    }
                                    onClick={() => onAdjustStock(item.id, -Math.floor(Number(stockAdjustments[item.id])))}
                                  >
                                    <X className="size-4 mr-2" />
                                    Remove Stock
                                  </Button>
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

      {/* Reject / Cancel Confirmation Dialog */}
      <Dialog open={!!rejectDialogOrder} onOpenChange={(open: boolean) => !open && setRejectDialogOrder(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Confirm {rejectDialogOrder?.isCustomOrder ? 'Rejection' : 'Cancellation'}</DialogTitle>
            <DialogDescription>
              Are you sure you want to {rejectDialogOrder?.isCustomOrder ? 'reject' : 'cancel'} order <span className="font-medium">{rejectDialogOrder?.id}</span>? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setRejectDialogOrder(null)}>
              Go Back
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={updatingStatusId === rejectDialogOrder?.id}
              onClick={() => {
                if (rejectDialogOrder) {
                  onUpdateOrderStatus(rejectDialogOrder.id, "canceled");
                  setRejectDialogOrder(null);
                }
              }}
            >
              {updatingStatusId === rejectDialogOrder?.id ? (
                <span className="size-4 mr-2 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <X className="size-4 mr-2" />
              )}
              {rejectDialogOrder?.isCustomOrder ? 'Reject' : 'Cancel'} Order
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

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
