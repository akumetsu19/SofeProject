import { useState } from 'react';
import { Order } from '../lib/types';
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

interface OrderTrackingProps {
  orders: Order[];
  onBack: () => void;
}

export function OrderTracking({ orders, onBack }: OrderTrackingProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);

  // Split orders into active and completed
  const activeOrders = orders
    .filter(order => order.status === 'pending' || order.status === 'in-progress')
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

  const completedOrders = orders
    .filter(order => order.status === 'completed' || order.status === 'canceled')
    .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());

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
      case 'in-progress':
        return <Package className="size-5 text-blue-500" />;
      case 'completed':
        return <CheckCircle2 className="size-5 text-green-500" />;
      case 'canceled':
        return <XCircle className="size-5 text-red-500" />;
      default:
        return null;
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
                          Order {newestActiveOrder.id}
                        </span>
                        {newestActiveOrder.isCustomOrder && (
                          <Badge variant="secondary" className="text-xs">
                            Custom Order
                          </Badge>
                        )}
                      </div>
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
                        {newestActiveOrder.status === 'pending' ? '25%' : '75%'}
                      </span>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ 
                          width: newestActiveOrder.status === 'pending' ? '25%' : '75%' 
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
                      {newestActiveOrder.status === 'pending' 
                        ? '⏳ Your order is being reviewed. We will update you soon!'
                        : '🎨 Your order is being crafted! Almost ready for pickup.'
                      }
                    </p>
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
              {newestActiveOrder && !searchQuery ? 'All Orders' : `Orders (${orders.length})`}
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
                                        Order {order.id}
                                      </p>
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
            {filterOrders(orders).length === 0 ? (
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
                  {filterOrders(orders).map((order) => (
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
                                      Order {order.id}
                                    </p>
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
