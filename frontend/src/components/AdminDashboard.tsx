import { useState } from "react";
import { Order, OrderStatus } from "../lib/types";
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
} from "lucide-react";
import { Separator } from "./ui/separator";
import { Badge } from "./ui/badge";

const ORDERS_PER_PAGE = 5;

interface AdminDashboardProps {
  orders: Order[];
  onUpdateOrderStatus: (
    orderId: string,
    status: OrderStatus,
  ) => void;
}

export function AdminDashboard({
  orders,
  onUpdateOrderStatus,
}: AdminDashboardProps) {
  const [statusFilter, setStatusFilter] = useState<
    OrderStatus | "all"
  >("all");
  const [currentPage, setCurrentPage] = useState(1);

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
  };

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header with stronger emphasis */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Admin Dashboard</h1>
        <p className="text-muted-foreground">Manage orders and track your business performance</p>
      </div>

      {/* Enhanced Stats Grid with Varied Sizes */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        {/* Large Featured Card - Total Revenue */}
        <Card className="md:col-span-2 border-2 card-elevated gradient-bg-primary">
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

        {/* Smaller Stats Cards */}
        <Card className="border-2 card-elevated hover:border-primary transition-colors">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between mb-2">
              <Package className="size-5 text-primary" />
              <Badge variant="secondary">{stats.totalOrders}</Badge>
            </div>
            <CardTitle className="text-lg">Total Orders</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">All time orders</p>
          </CardContent>
        </Card>

        <Card className="border-2 card-elevated hover:border-accent transition-colors bg-accent/5">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between mb-2">
              <AlertCircle className="size-5 text-accent-foreground" />
              <Badge className="bg-accent text-accent-foreground">{stats.pendingOrders}</Badge>
            </div>
            <CardTitle className="text-lg">Pending</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">Needs attention</p>
          </CardContent>
        </Card>
      </div>

      {/* Additional Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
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

        <Card className="border-2 hover:border-primary transition-colors">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">In Progress</p>
                <p className="text-2xl font-bold text-accent-foreground">
                  {orders.filter((o) => o.status === "in-progress").length}
                </p>
              </div>
              <Package className="size-6 text-accent-foreground" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-2 hover:border-destructive transition-colors">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Canceled</p>
                <p className="text-2xl font-bold text-destructive">
                  {orders.filter((o) => o.status === "canceled").length}
                </p>
              </div>
              <X className="size-6 text-destructive" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Orders Management with Enhanced Design */}
      <Card className="border-2">
        <CardHeader>
          <CardTitle className="text-2xl">Order Management</CardTitle>
          <CardDescription>Review and manage customer orders</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs
            value={statusFilter}
            onValueChange={(v) => {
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
        </CardContent>
      </Card>
    </div>
  );
}
