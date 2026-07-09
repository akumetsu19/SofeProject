import { useEffect, useState } from 'react';
import { Order, OrderStatus } from '../lib/types';
import { Card, CardContent } from './ui/card';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { OrderStatusBadge } from './OrderStatusBadge';
import { ArrowLeft, Search, Package, Clock, CheckCircle2, XCircle, ChevronDown, ChevronUp } from 'lucide-react';
import { Separator } from './ui/separator';
import { motion, AnimatePresence } from 'motion/react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from './ui/tabs';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { useAuth } from './AuthProvider';

interface OrderTrackingProps {
  orders: Order[];
  onBack: () => void;
}

export function OrderTracking({ orders, onBack }: OrderTrackingProps) {
  const API_BASE = (import.meta as any).env?.VITE_API_BASE_URL || 'http://localhost:5000/api';
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const [liveOrders, setLiveOrders] = useState<Order[]>(orders);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const printOrderReceipt = (orderId: string) => {
    const el = document.getElementById(`order-receipt-${orderId}`);
    if (!el) {
      window.print();
      return;
    }

    const w = window.open('', '_blank');
    if (!w) {
      window.print();
      return;
    }

    w.document.open();
    w.document.write(`<!doctype html><html><head><title>Receipt</title></head><body>${el.outerHTML}</body></html>`);
    w.document.close();
    w.focus();
    w.print();
    w.close();
  };

  useEffect(() => {
    setLiveOrders(orders);
  }, [orders]);

  useEffect(() => {
    if (!user?.id) return;

    let cancelled = false;

    const mapBackendStatus = (s: any): any => {
      const v = String(s || 'pending');
      if (v === 'processing') return 'in-progress';
      if (v === 'cancelled') return 'canceled';
      if (v === 'in_production') return 'in-progress';
      if (v === 'delivered') return 'completed';
      return v;
    };

    const fetchUserOrders = async () => {
      try {
        setLoading(true);
        setError('');

        // Fetch regular orders
        const res = await fetch(`${API_BASE}/orders/user/${user.id}`);
        if (!res.ok) throw new Error('Failed to fetch orders');
        const data = await res.json();
        const mapped: Order[] = (Array.isArray(data) ? data : []).map((o: any) => ({
          id: o._id || o.id,
          customerName: o.email ? String(o.email).split('@')[0] : '',
          customerEmail: o.email || '',
          customerPhone: o.phone || '',
          createdAt: o.createdAt ? new Date(o.createdAt) : new Date(),
          updatedAt: o.updatedAt ? new Date(o.updatedAt) : new Date(),
          items: Array.isArray(o.items)
            ? o.items.map((it: any) => ({
                productId: it.product?._id || it.product?.id || it.productId || '',
                productName: it.product?.name || it.productName || 'Product',
                quantity: Number(it.quantity) || 0,
                price: Number(it.price) || 0,
                size: it.variant || it.size || undefined,
              }))
            : [],
          total: Number(o.total) || 0,
          status: mapBackendStatus(o.status),
          pickupInStore: Boolean(o.pickupInStore),
          isCustomOrder: Boolean(o.isCustomOrder) || false,
        }));

        // Fetch custom orders
        let customOrders: Order[] = [];
        try {
          const customRes = await fetch(`${API_BASE}/custom-orders/user/${user.id}`);
          if (customRes.ok) {
            const customData = await customRes.json();
            customOrders = (Array.isArray(customData) ? customData : []).map((o: any) => {
              const qty = Number(o.quantity) || 1;
              const price = Number(o.pricePerPiece) || 0;
              const total = Number(o.total) || price * qty;
              return {
                id: o._id || o.id || `CO-${Date.now()}`,
                customerName: user?.name || '',
                customerEmail: user?.email || '',
                customerPhone: user?.phone || '',
                createdAt: o.createdAt ? new Date(o.createdAt) : new Date(),
                updatedAt: o.updatedAt ? new Date(o.updatedAt) : new Date(),
                items: [
                  {
                    productId: 'custom',
                    productName: o.requestDetails || 'Custom Order',
                    quantity: qty,
                    price,
                    customNotes: o.aiPrompt || undefined,
                  },
                ],
                total,
                status: mapBackendStatus(o.status) as OrderStatus,
                pickupInStore: true,
                isCustomOrder: true,
                paymentMethod: o.paymentMethod || undefined,
                pricePerPiece: price,
                customQuantity: qty,
              };
            });
          }
        } catch {
          // Ignore custom orders fetch failure
        }

        if (!cancelled) setLiveOrders([...mapped, ...customOrders]);
      } catch (e: any) {
        if (!cancelled) setError(e?.message || 'Failed to fetch orders');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchUserOrders();
    const interval = window.setInterval(fetchUserOrders, 15000);

    return () => {
      cancelled = true;
      window.clearInterval(interval);
    };
  }, [API_BASE, user?.id, user?.name, user?.email, user?.phone]);

  // Split orders into active and completed
  const activeOrders = liveOrders
    .filter(order => order.status === 'pending' || order.status === 'quoted' || order.status === 'confirmed' || order.status === 'in-progress' || order.status === 'ready')
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

  const completedOrders = liveOrders
    .filter(order => order.status === 'completed' || order.status === 'canceled')
    .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());

  const onConfirmCustomOrder = async (orderId: string) => {
    try {
      const res = await fetch(`${API_BASE}/custom-orders/${orderId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'confirmed' }),
      });
      if (!res.ok) throw new Error('Failed to confirm order');
      setLiveOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: 'confirmed' as OrderStatus } : o))
      );
    } catch (e: any) {
      setError(e?.message || 'Failed to confirm order');
    }
  };

  // Get the newest active order for hero display
  const newestActiveOrder = activeOrders[0];

  const filterOrders = (orderList: Order[]) => {
    if (!searchQuery) return orderList;
    return orderList.filter(order => 
      order.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.customerEmail.toLowerCase().includes(searchQuery.toLowerCase())
    );
  };

  const filteredCompleted = filterOrders(completedOrders);

  const toggleExpand = (orderId: string) => {
    setExpandedOrderId(expandedOrderId === orderId ? null : orderId);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Clock className="size-5 text-yellow-500" />;
      case 'quoted':
        return <Package className="size-5 text-blue-400" />;
      case 'confirmed':
        return <CheckCircle2 className="size-5 text-emerald-500" />;
      case 'in-progress':
        return <Package className="size-5 text-blue-500" />;
      case 'ready':
        return <Package className="size-5 text-violet-500" />;
      case 'completed':
        return <CheckCircle2 className="size-5 text-green-500" />;
      case 'canceled':
        return <XCircle className="size-5 text-red-500" />;
      default:
        return null;
    }
  };

  const getProgressPercent = (status: string) => {
    switch (status) {
      case 'pending': return '15%';
      case 'quoted': return '30%';
      case 'confirmed': return '45%';
      case 'in-progress': return '70%';
      case 'ready': return '85%';
      case 'completed': return '100%';
      default: return '15%';
    }
  };

  const getStatusMessage = (order: Order) => {
    switch (order.status) {
      case 'pending':
        return '⏳ Your order is being reviewed. We will update you soon!';
      case 'quoted':
        return `💰 Your order has been priced at ₱${(order.pricePerPiece || 0).toFixed(2)} per piece (total ₱${order.total.toFixed(2)}). Please confirm to proceed to payment.`;
      case 'confirmed':
        return '🎨 Your order is confirmed and will start production soon!';
      case 'in-progress':
        return '🎨 Your order is being crafted! Almost ready for pickup.';
      case 'ready':
        return '📦 Your order is ready for pickup/delivery!';
      case 'completed':
        return '✅ Your order has been delivered. Thank you!';
      case 'canceled':
        return '❌ Your order has been canceled.';
      default:
        return '';
    }
  };

  return (
    <div className="min-h-screen bg-muted/20">
      <div className="container mx-auto px-4 py-8 max-w-5xl">
        <Button variant="ghost" onClick={onBack} className="mb-6">
          <ArrowLeft className="size-4 mr-2" />
          Back to Home
        </Button>

        <div className="mb-8">
          <h1 className="mb-2 text-foreground">My Orders</h1>
          <p className="text-muted-foreground">
            Track and manage your orders
          </p>
        </div>

        {/* Search */}
        <div className="mb-6">
          {loading && (
            <div className="mb-2 text-sm text-muted-foreground">Refreshing orders…</div>
          )}
          {error && (
            <div className="mb-2 text-sm text-destructive">{error}</div>
          )}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
            <Input
              placeholder="Search by order ID or email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 h-11 rounded-lg"
            />
          </div>
        </div>

        {/* Active Order (Hero Display) */}
        {newestActiveOrder && !searchQuery && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <h2 className="mb-4 text-foreground">Active Order</h2>
            <Card className="overflow-hidden border-2">
              <CardContent className="p-0">
                <div className="bg-gradient-to-br from-primary/5 to-primary/10 p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <div className="flex items-center gap-3 mb-2">
                        {getStatusIcon(newestActiveOrder.status)}
                        <span className="text-sm text-muted-foreground">
                          {newestActiveOrder.items?.[0]?.productName || 'Order'}
                        </span>
                        {newestActiveOrder.isCustomOrder && (
                          <Badge variant="secondary" className="text-xs">
                            Custom Order
                          </Badge>
                        )}
                      </div>
                      <div className="text-xs text-muted-foreground">Order ID: {newestActiveOrder.id}</div>
                      <OrderStatusBadge status={newestActiveOrder.status} />
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-muted-foreground mb-1">Order Date</p>
                      <p className="text-foreground">
                        {newestActiveOrder.createdAt.toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="mb-4">
                    <div className="flex justify-between mb-2">
                      <span className="text-xs text-muted-foreground">Order Progress</span>
                      <span className="text-xs text-primary">
                        {getProgressPercent(newestActiveOrder.status)}
                      </span>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{
                          width: getProgressPercent(newestActiveOrder.status),
                        }}
                        transition={{ duration: 0.8, ease: 'easeOut' }}
                        className="h-full bg-primary"
                      />
                    </div>
                  </div>

                  {/* Order Items */}
                  <div className="space-y-3">
                    {newestActiveOrder.items.map((item, index) => (
                      <div
                        key={index}
                        className="flex items-center gap-3 bg-background/50 p-3 rounded-lg"
                      >
                        <div className="w-12 h-12 bg-muted rounded-lg overflow-hidden flex-shrink-0">
                          <ImageWithFallback
                            src="https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=100&h=100&fit=crop"
                            alt={item.productName}
                            className="size-full object-cover"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm text-foreground truncate">
                            {item.productName}
                            {item.size && <span className="text-muted-foreground"> · {item.size}</span>}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Qty: {item.quantity}
                            {newestActiveOrder.isCustomOrder && newestActiveOrder.pricePerPiece !== undefined && (
                              <span> · ₱{newestActiveOrder.pricePerPiece.toFixed(2)} / pc</span>
                            )}
                          </p>
                        </div>
                        <p className="text-sm text-foreground">
                          ₱{(item.price * item.quantity).toFixed(2)}
                        </p>
                      </div>
                    ))}
                  </div>

                  <Separator className="my-4" />

                  {/* Total */}
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Total</span>
                    <span className="text-2xl text-foreground">
                      ₱{newestActiveOrder.total.toFixed(2)}
                    </span>
                  </div>

                  {/* Status Message */}
                  <div className="mt-4 p-3 bg-background/70 rounded-lg">
                    <p className="text-sm text-muted-foreground">
                      {getStatusMessage(newestActiveOrder)}
                    </p>
                  </div>

                  <div className="mt-4 flex justify-end gap-2">
                    {newestActiveOrder.isCustomOrder && newestActiveOrder.status === 'quoted' && (
                      <Button
                        type="button"
                        size="sm"
                        className="gradient-bg-primary rounded-full"
                        onClick={() => onConfirmCustomOrder(newestActiveOrder.id)}
                      >
                        <CheckCircle2 className="size-4 mr-2" />
                        Confirm Order
                      </Button>
                    )}
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => printOrderReceipt(newestActiveOrder.id)}
                      className="rounded-full"
                    >
                      Print Receipt
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Tabs for History/All Orders */}
        <Tabs defaultValue={newestActiveOrder ? "history" : "all"} className="w-full">
          <TabsList className="w-full justify-start mb-6 h-11">
            {newestActiveOrder && !searchQuery && (
              <TabsTrigger value="history" className="flex-1">
                History ({completedOrders.length})
              </TabsTrigger>
            )}
            <TabsTrigger value="all" className="flex-1">
              {newestActiveOrder && !searchQuery ? 'All Orders' : `Orders (${liveOrders.length})`}
            </TabsTrigger>
          </TabsList>

          {newestActiveOrder && !searchQuery && (
            <TabsContent value="history" className="mt-0">
              {filteredCompleted.length === 0 ? (
                <Card>
                  <CardContent className="py-16 text-center">
                    <Package className="size-12 mx-auto mb-4 text-muted-foreground" />
                    <p className="text-muted-foreground">No order history</p>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-3">
                  <AnimatePresence>
                    {filteredCompleted.map((order) => (
                      <motion.div
                        key={order.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                      >
                        <Card className="overflow-hidden">
                          <CardContent className="p-0">
                            <button
                              onClick={() => toggleExpand(order.id)}
                              className="w-full p-4 text-left hover:bg-muted/30 transition-colors"
                            >
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                  {getStatusIcon(order.status)}
                                  <div>
                                    <div className="flex items-center gap-2 mb-1">
                                      <p className="text-sm text-foreground">
                                        {order.items?.[0]?.productName || 'Order'}
                                      </p>
                                      <span className="text-xs text-muted-foreground">{order.id}</span>
                                      {order.isCustomOrder && (
                                        <Badge variant="outline" className="text-xs">
                                          Custom
                                        </Badge>
                                      )}
                                    </div>
                                    <p className="text-xs text-muted-foreground">
                                      {order.updatedAt.toLocaleDateString()} · {order.items.length} items
                                    </p>
                                  </div>
                                </div>
                                <div className="flex items-center gap-4">
                                  <OrderStatusBadge status={order.status} />
                                  {expandedOrderId === order.id ? (
                                    <ChevronUp className="size-5 text-muted-foreground" />
                                  ) : (
                                    <ChevronDown className="size-5 text-muted-foreground" />
                                  )}
                                </div>
                              </div>
                            </button>

                            <AnimatePresence>
                              {expandedOrderId === order.id && (
                                <motion.div
                                  initial={{ height: 0, opacity: 0 }}
                                  animate={{ height: 'auto', opacity: 1 }}
                                  exit={{ height: 0, opacity: 0 }}
                                  transition={{ duration: 0.2 }}
                                >
                                  <Separator />
                                  <div className="p-4 space-y-4 bg-muted/20">
                                    {/* Items */}
                                    <div className="space-y-2">
                                      {order.items.map((item, index) => (
                                        <div 
                                          key={index}
                                          className="flex justify-between items-center text-sm"
                                        >
                                          <span className="text-muted-foreground">
                                            {item.productName} {item.size && `(${item.size})`} × {item.quantity}
                                          </span>
                                          <span className="text-foreground">
                                            ₱{(item.price * item.quantity).toFixed(2)}
                                          </span>
                                        </div>
                                      ))}
                                    </div>

                                    <Separator />

                                    {/* Receipt */}
                                    <div className="space-y-3">
                                      <div className="flex items-center justify-between gap-3">
                                        <p className="text-sm text-foreground">Receipt</p>
                                        <Button
                                          type="button"
                                          variant="outline"
                                          size="sm"
                                          onClick={() => printOrderReceipt(order.id)}
                                          className="rounded-full"
                                        >
                                          Print
                                        </Button>
                                      </div>
                                      <div
                                        id={`order-receipt-${order.id}`}
                                        className="rounded-lg border bg-background p-4"
                                      >
                                        <div className="flex items-start justify-between gap-4">
                                          <div>
                                            <p className="text-xs text-muted-foreground">Order ID</p>
                                            <p className="text-sm text-foreground">{order.id}</p>
                                          </div>
                                          <div className="text-right">
                                            <p className="text-xs text-muted-foreground">Date</p>
                                            <p className="text-sm text-foreground">{order.createdAt.toLocaleString()}</p>
                                          </div>
                                        </div>

                                        <Separator className="my-3" />

                                        <div className="space-y-2">
                                          {order.items.map((item, index) => (
                                            <div key={index} className="flex justify-between text-sm">
                                              <span className="text-muted-foreground">
                                                {item.productName} {item.size && `(${item.size})`} × {item.quantity}
                                              </span>
                                              <span className="text-foreground">₱{(item.price * item.quantity).toFixed(2)}</span>
                                            </div>
                                          ))}
                                        </div>

                                        <Separator className="my-3" />

                                        <div className="flex justify-between items-center">
                                          <span className="text-muted-foreground">Total</span>
                                          <span className="text-foreground">₱{order.total.toFixed(2)}</span>
                                        </div>
                                      </div>
                                    </div>

                                    <div className="flex justify-between items-center">
                                      <span className="text-muted-foreground">Total</span>
                                      <span className="text-xl text-foreground">
                                        ₱{order.total.toFixed(2)}
                                      </span>
                                    </div>
                                  </div>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </CardContent>
                        </Card>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              )}
            </TabsContent>
          )}

          <TabsContent value="all" className="mt-0">
            {filterOrders(liveOrders).length === 0 ? (
              <Card>
                <CardContent className="py-16 text-center">
                  <Package className="size-12 mx-auto mb-4 text-muted-foreground" />
                  <p className="text-muted-foreground">
                    {searchQuery ? 'No orders found matching your search' : 'No orders to display'}
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-3">
                <AnimatePresence>
                  {filterOrders(liveOrders).map((order) => (
                    <motion.div
                      key={order.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                    >
                      <Card className="overflow-hidden">
                        <CardContent className="p-0">
                          <button
                            onClick={() => toggleExpand(order.id)}
                            className="w-full p-4 text-left hover:bg-muted/30 transition-colors"
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                {getStatusIcon(order.status)}
                                <div>
                                  <div className="flex items-center gap-2 mb-1">
                                    <p className="text-sm text-foreground">
                                      {order.items?.[0]?.productName || 'Order'}
                                    </p>
                                    <span className="text-xs text-muted-foreground">{order.id}</span>
                                    {order.isCustomOrder && (
                                      <Badge variant="outline" className="text-xs">
                                        Custom
                                      </Badge>
                                    )}
                                  </div>
                                  <p className="text-xs text-muted-foreground">
                                    {order.createdAt.toLocaleDateString()} · {order.items.length} items
                                  </p>
                                </div>
                              </div>
                              <div className="flex items-center gap-4">
                                <OrderStatusBadge status={order.status} />
                                {expandedOrderId === order.id ? (
                                  <ChevronUp className="size-5 text-muted-foreground" />
                                ) : (
                                  <ChevronDown className="size-5 text-muted-foreground" />
                                )}
                              </div>
                            </div>
                          </button>

                          <AnimatePresence>
                            {expandedOrderId === order.id && (
                              <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: 'auto', opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={{ duration: 0.2 }}
                              >
                                <Separator />
                                <div className="p-4 space-y-4 bg-muted/20">
                                  {/* Items */}
                                  <div className="space-y-2">
                                    {order.items.map((item, index) => (
                                      <div 
                                        key={index}
                                        className="flex justify-between items-center text-sm"
                                      >
                                        <span className="text-muted-foreground">
                                          {item.productName} {item.size && `(${item.size})`} × {item.quantity}
                                        </span>
                                        <span className="text-foreground">
                                          ₱{(item.price * item.quantity).toFixed(2)}
                                        </span>
                                      </div>
                                    ))}
                                  </div>

                                  <Separator />

                                  {/* Receipt */}
                                  <div className="space-y-3">
                                    <div className="flex items-center justify-between gap-3">
                                      <p className="text-sm text-foreground">Receipt</p>
                                      <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={() => printOrderReceipt(order.id)}
                                        className="rounded-full"
                                      >
                                        Print
                                      </Button>
                                    </div>
                                    <div
                                      id={`order-receipt-${order.id}`}
                                      className="rounded-lg border bg-background p-4"
                                    >
                                      <div className="flex items-start justify-between gap-4">
                                        <div>
                                          <p className="text-xs text-muted-foreground">Order ID</p>
                                          <p className="text-sm text-foreground">{order.id}</p>
                                        </div>
                                        <div className="text-right">
                                          <p className="text-xs text-muted-foreground">Date</p>
                                          <p className="text-sm text-foreground">{order.createdAt.toLocaleString()}</p>
                                        </div>
                                      </div>

                                      <Separator className="my-3" />

                                      <div className="space-y-2">
                                        {order.items.map((item, index) => (
                                          <div key={index} className="flex justify-between text-sm">
                                            <span className="text-muted-foreground">
                                              {item.productName} {item.size && `(${item.size})`} × {item.quantity}
                                            </span>
                                            <span className="text-foreground">₱{(item.price * item.quantity).toFixed(2)}</span>
                                          </div>
                                        ))}
                                      </div>

                                      <Separator className="my-3" />

                                      <div className="flex justify-between items-center">
                                        <span className="text-muted-foreground">Total</span>
                                        <span className="text-foreground">₱{order.total.toFixed(2)}</span>
                                      </div>
                                    </div>
                                  </div>

                                  <div className="flex justify-between items-center">
                                    <span className="text-muted-foreground">Total</span>
                                    <span className="text-xl text-foreground">
                                      ₱{order.total.toFixed(2)}
                                    </span>
                                  </div>
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
