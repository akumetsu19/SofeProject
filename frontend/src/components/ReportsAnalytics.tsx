import { useEffect, useState } from 'react';
import { Order } from '../lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend, LineChart, Line, Area, AreaChart } from 'recharts';
import { TrendingUp, TrendingDown, Package, Users, Printer, BarChart3, ShoppingBag, Clock, CheckCircle2, XCircle, Calendar, ArrowUpRight, ArrowDownRight, Sparkles } from 'lucide-react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Separator } from './ui/separator';

export function ReportsAnalytics() {
  const API_BASE = (import.meta as any).env?.VITE_API_BASE_URL || 'http://localhost:5000/api';
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');
  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setLoading(true);
        const res = await fetch(`${API_BASE}/orders`);
        if (!res.ok) throw new Error('Failed to fetch orders');
        const data = await res.json();
        const mapped: Order[] = (Array.isArray(data) ? data : []).map((o: any) => ({
          id: o._id || o.id,
          customerName: o.email ? String(o.email).split('@')[0] : '',
          customerEmail: o.email || '',
          createdAt: o.createdAt ? new Date(o.createdAt) : new Date(),
          items: Array.isArray(o.items)
            ? o.items.map((it: any) => ({
                productName: it.product?.name || 'Product',
                size: it.variant || undefined,
                quantity: Number(it.quantity) || 0,
                price: Number(it.price) || 0,
              }))
            : [],
          total: Number(o.total) || 0,
          status: ((): any => {
            const s = String(o.status || 'pending');
            if (s === 'processing') return 'in-progress';
            if (s === 'cancelled') return 'canceled';
            return s;
          })(),
          isCustomOrder: Boolean(o.isCustomOrder) || false,
        }));
        setOrders(mapped);
      } catch (e: any) {
        setError(e?.message || 'Error fetching orders');
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, [API_BASE]);
  const [dateRange, setDateRange] = useState<'7days' | '30days' | 'all'>('7days');

  // Calculate daily sales based on date range
  const getDaysCount = () => {
    switch (dateRange) {
      case '7days': return 7;
      case '30days': return 30;
      case 'all': return 90;
    }
  };

  const dailySales = Array.from({ length: getDaysCount() }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (getDaysCount() - 1 - i));
    const dayOrders = orders.filter(o => {
      const orderDate = new Date(o.createdAt);
      return orderDate.toDateString() === date.toDateString();
    });
    return {
      date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      revenue: dayOrders.reduce((sum, o) => sum + o.total, 0),
      orders: dayOrders.length,
    };
  });

  // Calculate category breakdown with better categorization
  const categoryData = orders.reduce((acc, order) => {
    order.items.forEach(item => {
      const productName = item.productName.toLowerCase();
      let category = 'Other';
      
      if (productName.includes('shirt') || productName.includes('t-shirt')) category = 'Shirts';
      else if (productName.includes('business card')) category = 'Business Cards';
      else if (productName.includes('crochet')) category = 'Crochet';
      else if (productName.includes('sticker')) category = 'Stickers';
      else if (productName.includes('flyer')) category = 'Flyers';
      else if (productName.includes('tarpaulin')) category = 'Tarpaulins';
      else if (productName.includes('mug')) category = 'Mugs';
      else if (productName.includes('bouquet')) category = 'Bouquets';
      else if (productName.includes('planner')) category = 'Planners';
      else if (productName.includes('lanyard')) category = 'Lanyards';
      
      if (!acc[category]) {
        acc[category] = { revenue: 0, count: 0 };
      }
      acc[category].revenue += item.price * item.quantity;
      acc[category].count += item.quantity;
    });
    return acc;
  }, {} as Record<string, { revenue: number; count: number }>);

  const categoryChartData = Object.entries(categoryData)
    .map(([name, data]) => ({
      name,
      value: parseFloat(data.revenue.toFixed(2)),
      count: data.count,
    }))
    .sort((a, b) => b.value - a.value);

  // Popular products with revenue
  const productData = orders.reduce((acc, order) => {
    order.items.forEach(item => {
      if (!acc[item.productName]) {
        acc[item.productName] = { count: 0, revenue: 0 };
      }
      acc[item.productName].count += item.quantity;
      acc[item.productName].revenue += item.price * item.quantity;
    });
    return acc;
  }, {} as Record<string, { count: number; revenue: number }>);

  const popularProducts = Object.entries(productData)
    .sort(([, a], [, b]) => b.count - a.count)
    .slice(0, 5)
    .map(([name, data]) => ({ 
      name, 
      count: data.count, 
      revenue: data.revenue 
    }));

  // ColorHunt palette for charts
  const COLORS = ['#4C763B', '#B0CE88', '#FFFD8B', '#043915', '#7FA65A', '#9AB87D', '#FFE16B', '#2C5421'];

  // Stats
  const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0);
  const avgOrderValue = orders.length > 0 ? totalRevenue / orders.length : 0;
  const uniqueCustomers = new Set(orders.map(o => o.customerEmail)).size;
  const completedOrders = orders.filter(o => o.status === 'completed').length;
  const pendingOrders = orders.filter(o => o.status === 'pending').length;
  const inProgressOrders = orders.filter(o => o.status === 'in-progress').length;
  const canceledOrders = orders.filter(o => o.status === 'canceled').length;

  // Calculate growth (compare last 7 days vs previous 7 days)
  const last7Days = orders.filter(o => {
    const orderDate = new Date(o.createdAt);
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    return orderDate >= sevenDaysAgo;
  });

  const previous7Days = orders.filter(o => {
    const orderDate = new Date(o.createdAt);
    const fourteenDaysAgo = new Date();
    fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 14);
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    return orderDate >= fourteenDaysAgo && orderDate < sevenDaysAgo;
  });

  const last7DaysRevenue = last7Days.reduce((sum, o) => sum + o.total, 0);
  const previous7DaysRevenue = previous7Days.reduce((sum, o) => sum + o.total, 0);
  const revenueGrowth = previous7DaysRevenue > 0 
    ? ((last7DaysRevenue - previous7DaysRevenue) / previous7DaysRevenue) * 100 
    : 0;

  const orderGrowth = previous7Days.length > 0 
    ? ((last7Days.length - previous7Days.length) / previous7Days.length) * 100 
    : 0;

  // Status breakdown data
  const statusData = [
    { name: 'Completed', value: completedOrders, color: '#4C763B' },
    { name: 'In Progress', value: inProgressOrders, color: '#B0CE88' },
    { name: 'Pending', value: pendingOrders, color: '#FFFD8B' },
    { name: 'Canceled', value: canceledOrders, color: '#dc2626' },
  ].filter(item => item.value > 0);

  // Print function
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="container mx-auto px-4 py-8 space-y-8">
      {/* Header */}
      <div className="relative overflow-hidden rounded-2xl gradient-bg-primary p-8 border-2">
        <div className="relative z-10">
          <div className="flex items-start justify-between mb-4">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-primary-foreground/20 rounded-lg backdrop-blur-sm">
                  <BarChart3 className="size-6 text-primary-foreground" />
                </div>
                <h1 className="text-4xl text-primary-foreground">Reports & Analytics</h1>
              </div>
              <p className="text-primary-foreground/80 text-lg">Track your business performance and insights</p>
            </div>
            <Button onClick={handlePrint} variant="secondary" className="gap-2 bg-primary-foreground/20 hover:bg-primary-foreground/30 text-primary-foreground border-0">
              <Printer className="size-4" />
              Print Report
            </Button>
          </div>
          
          {/* Date Range Selector */}
          <div className="flex gap-2 mt-6">
            <Button
              size="sm"
              variant={dateRange === '7days' ? 'secondary' : 'ghost'}
              onClick={() => setDateRange('7days')}
              className={dateRange === '7days' ? 'bg-primary-foreground/20 text-primary-foreground hover:bg-primary-foreground/30' : 'text-primary-foreground/70 hover:text-primary-foreground hover:bg-primary-foreground/10'}
            >
              <Calendar className="size-3 mr-1" />
              Last 7 Days
            </Button>
            <Button
              size="sm"
              variant={dateRange === '30days' ? 'secondary' : 'ghost'}
              onClick={() => setDateRange('30days')}
              className={dateRange === '30days' ? 'bg-primary-foreground/20 text-primary-foreground hover:bg-primary-foreground/30' : 'text-primary-foreground/70 hover:text-primary-foreground hover:bg-primary-foreground/10'}
            >
              <Calendar className="size-3 mr-1" />
              Last 30 Days
            </Button>
            <Button
              size="sm"
              variant={dateRange === 'all' ? 'secondary' : 'ghost'}
              onClick={() => setDateRange('all')}
              className={dateRange === 'all' ? 'bg-primary-foreground/20 text-primary-foreground hover:bg-primary-foreground/30' : 'text-primary-foreground/70 hover:text-primary-foreground hover:bg-primary-foreground/10'}
            >
              <Calendar className="size-3 mr-1" />
              Last 90 Days
            </Button>
          </div>
        </div>
        
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary-foreground/5 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-primary-foreground/5 rounded-full blur-3xl" />
      </div>

      {/* Key Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Revenue */}
        <Card className="border-2 overflow-hidden relative group hover:shadow-xl transition-all duration-300">
          <div className="absolute inset-0 bg-gradient-to-br from-[#4C763B] to-[#043915] opacity-0 group-hover:opacity-5 transition-opacity" />
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between mb-2">
              <div className="p-2.5 rounded-xl bg-gradient-to-br from-[#4C763B] to-[#043915]">
                <span className="text-white text-xl">₱</span>
              </div>
              {revenueGrowth !== 0 && (
                <Badge 
                  variant="outline" 
                  className={revenueGrowth > 0 ? "bg-[#B0CE88]/20 border-[#4C763B] text-[#043915]" : "bg-red-100 border-red-300 text-red-700"}
                >
                  {revenueGrowth > 0 ? <TrendingUp className="size-3 mr-1" /> : <TrendingDown className="size-3 mr-1" />}
                  {Math.abs(revenueGrowth).toFixed(1)}%
                </Badge>
              )}
            </div>
            <CardDescription className="text-xs">Total Revenue</CardDescription>
            <CardTitle className="text-3xl">₱{totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground">All time earnings</p>
          </CardContent>
        </Card>

        {/* Average Order Value */}
        <Card className="border-2 overflow-hidden relative group hover:shadow-xl transition-all duration-300">
          <div className="absolute inset-0 bg-gradient-to-br from-[#B0CE88] to-[#4C763B] opacity-0 group-hover:opacity-5 transition-opacity" />
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between mb-2">
              <div className="p-2.5 rounded-xl bg-gradient-to-br from-[#B0CE88] to-[#4C763B]">
                <TrendingUp className="size-5 text-white" />
              </div>
              <Badge variant="secondary" className="border-[#B0CE88] bg-[#B0CE88]/20 text-[#1a2e14] dark:text-[#dff6d0]">
                ₱{avgOrderValue.toFixed(0)}
              </Badge>
            </div>
            <CardDescription className="text-xs">Average Order</CardDescription>
            <CardTitle className="text-3xl">₱{avgOrderValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground">Per order average</p>
          </CardContent>
        </Card>

        {/* Total Orders */}
        <Card className="border-2 overflow-hidden relative group hover:shadow-xl transition-all duration-300">
          <div className="absolute inset-0 bg-gradient-to-br from-[#FFFD8B] to-[#B0CE88] opacity-0 group-hover:opacity-5 transition-opacity" />
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between mb-2">
              <div className="p-2.5 rounded-xl bg-gradient-to-br from-[#FFFD8B] to-[#B0CE88]">
                <ShoppingBag className="size-5 text-[#043915]" />
              </div>
              {orderGrowth !== 0 && (
                <Badge 
                  variant="outline" 
                  className={orderGrowth > 0 ? "bg-[#FFFD8B]/50 border-[#B0CE88] text-[#043915]" : "bg-red-100 border-red-300 text-red-700"}
                >
                  {orderGrowth > 0 ? <ArrowUpRight className="size-3 mr-1" /> : <ArrowDownRight className="size-3 mr-1" />}
                  {Math.abs(orderGrowth).toFixed(1)}%
                </Badge>
              )}
            </div>
            <CardDescription className="text-xs">Total Orders</CardDescription>
            <CardTitle className="text-3xl">{orders.length.toLocaleString()}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground">All time orders</p>
          </CardContent>
        </Card>

        {/* Unique Customers */}
        <Card className="border-2 overflow-hidden relative group hover:shadow-xl transition-all duration-300">
          <div className="absolute inset-0 bg-gradient-to-br from-[#4C763B] to-[#B0CE88] opacity-0 group-hover:opacity-5 transition-opacity" />
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between mb-2">
              <div className="p-2.5 rounded-xl bg-gradient-to-br from-[#4C763B] to-[#B0CE88]">
                <Users className="size-5 text-white" />
              </div>
              <Badge variant="secondary" className="border-[#4C763B] bg-[#4C763B]/20 text-[#1a2e14] dark:text-[#dff6d0]">
                Active
              </Badge>
            </div>
            <CardDescription className="text-xs">Unique Customers</CardDescription>
            <CardTitle className="text-3xl">{uniqueCustomers.toLocaleString()}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground">Total customer base</p>
          </CardContent>
        </Card>
      </div>

      {/* Order Status Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-2 hover:border-[#4C763B] transition-colors">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-sm text-muted-foreground mb-1">Completed</p>
                <p className="text-2xl text-[#4C763B]">{completedOrders}</p>
              </div>
              <div className="p-3 rounded-xl bg-[#4C763B]/10">
                <CheckCircle2 className="size-6 text-[#4C763B]" />
              </div>
            </div>
            <div className="mt-3 pt-3 border-t">
              <p className="text-xs text-muted-foreground">
                {orders.length > 0 ? ((completedOrders / orders.length) * 100).toFixed(1) : 0}% of total
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-2 hover:border-[#B0CE88] transition-colors">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-sm text-muted-foreground mb-1">In Progress</p>
                <p className="text-2xl text-[#B0CE88]">{inProgressOrders}</p>
              </div>
              <div className="p-3 rounded-xl bg-[#B0CE88]/10">
                <Clock className="size-6 text-[#B0CE88]" />
              </div>
            </div>
            <div className="mt-3 pt-3 border-t">
              <p className="text-xs text-muted-foreground">
                {orders.length > 0 ? ((inProgressOrders / orders.length) * 100).toFixed(1) : 0}% of total
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-2 hover:border-[#FFFD8B] transition-colors">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-sm text-muted-foreground mb-1">Pending</p>
                <p className="text-2xl text-[#043915]">{pendingOrders}</p>
              </div>
              <div className="p-3 rounded-xl" style={{ backgroundColor: '#FFFD8B30' }}>
                <Package className="size-6 text-[#043915]" />
              </div>
            </div>
            <div className="mt-3 pt-3 border-t">
              <p className="text-xs text-muted-foreground">
                {orders.length > 0 ? ((pendingOrders / orders.length) * 100).toFixed(1) : 0}% of total
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-2 hover:border-red-300 transition-colors">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-sm text-muted-foreground mb-1">Canceled</p>
                <p className="text-2xl text-red-600">{canceledOrders}</p>
              </div>
              <div className="p-3 rounded-xl bg-red-100">
                <XCircle className="size-6 text-red-600" />
              </div>
            </div>
            <div className="mt-3 pt-3 border-t">
              <p className="text-xs text-muted-foreground">
                {orders.length > 0 ? ((canceledOrders / orders.length) * 100).toFixed(1) : 0}% of total
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Section */}
      <Tabs defaultValue="sales" className="space-y-6">
        <TabsList className="grid w-full max-w-2xl grid-cols-4 h-auto p-1">
          <TabsTrigger value="sales" className="data-[state=active]:bg-[#4C763B] data-[state=active]:text-white">
            <BarChart3 className="size-4 mr-2" />
            Sales Trend
          </TabsTrigger>
          <TabsTrigger value="categories" className="data-[state=active]:bg-[#B0CE88] data-[state=active]:text-[#043915]">
            <Package className="size-4 mr-2" />
            Categories
          </TabsTrigger>
          <TabsTrigger value="products" className="data-[state=active]:bg-[#FFFD8B] data-[state=active]:text-[#043915]">
            <TrendingUp className="size-4 mr-2" />
            Products
          </TabsTrigger>
          <TabsTrigger value="status" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-[#4C763B] data-[state=active]:to-[#043915] data-[state=active]:text-white">
            <Sparkles className="size-4 mr-2" />
            Status
          </TabsTrigger>
        </TabsList>

        {/* Sales Trend Tab */}
        <TabsContent value="sales">
          <Card className="border-2 overflow-hidden">
            <CardHeader className="bg-gradient-to-r from-[#4C763B]/5 to-[#B0CE88]/5 pb-6">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-2xl">Daily Sales Performance</CardTitle>
                  <CardDescription className="mt-1">Revenue and order trends over time</CardDescription>
                </div>
                <div className="p-3 bg-gradient-to-br from-[#4C763B] to-[#043915] rounded-xl">
                  <BarChart3 className="size-6 text-white" />
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              {dailySales.every(day => day.revenue === 0) ? (
                <div className="text-center py-20">
                  <div className="inline-flex items-center justify-center w-20 h-20 rounded-full mb-4 bg-gradient-to-br from-[#B0CE88] to-[#4C763B]">
                    <BarChart3 className="size-10 text-white" />
                  </div>
                  <h3 className="text-xl mb-2">No Sales Data</h3>
                  <p className="text-muted-foreground max-w-sm mx-auto mb-4">
                    Sales data for the selected period will appear here once you have orders.
                  </p>
                  <Badge variant="outline" className="border-[#4C763B] text-[#4C763B]">
                    <Package className="size-3 mr-1" />
                    Awaiting Orders
                  </Badge>
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Summary Stats */}
                  <div className="grid grid-cols-3 gap-4 p-4 bg-muted/30 rounded-lg">
                    <div className="text-center">
                      <p className="text-sm text-muted-foreground mb-1">Total Revenue</p>
                      <p className="text-xl text-[#4C763B]">
                        ₱{dailySales.reduce((sum, day) => sum + day.revenue, 0).toLocaleString()}
                      </p>
                    </div>
                    <div className="text-center">
                      <p className="text-sm text-muted-foreground mb-1">Total Orders</p>
                      <p className="text-xl text-[#B0CE88]">
                        {dailySales.reduce((sum, day) => sum + day.orders, 0)}
                      </p>
                    </div>
                    <div className="text-center">
                      <p className="text-sm text-muted-foreground mb-1">Avg per Day</p>
                      <p className="text-xl text-[#043915]">
                        ₱{(dailySales.reduce((sum, day) => sum + day.revenue, 0) / getDaysCount()).toLocaleString(undefined, { maximumFractionDigits: 0 })}
                      </p>
                    </div>
                  </div>

                  {/* Chart */}
                  <ResponsiveContainer width="100%" height={400}>
                    <AreaChart data={dailySales} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                      <defs>
                        <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#4C763B" stopOpacity={0.8}/>
                          <stop offset="95%" stopColor="#B0CE88" stopOpacity={0.2}/>
                        </linearGradient>
                        <linearGradient id="ordersGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#FFFD8B" stopOpacity={0.8}/>
                          <stop offset="95%" stopColor="#FFFD8B" stopOpacity={0.1}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" opacity={0.3} />
                      <XAxis 
                        dataKey="date" 
                        stroke="var(--muted-foreground)" 
                        tick={{ fontSize: 12, fill: "var(--muted-foreground)" }}
                        angle={-45}
                        textAnchor="end"
                        height={80}
                      />
                      <YAxis 
                        yAxisId="left"
                        stroke="#4C763B" 
                        tick={{ fontSize: 12, fill: "#4C763B" }}
                        tickFormatter={(value) => `₱${value}`}
                      />
                      <YAxis 
                        yAxisId="right"
                        orientation="right"
                        stroke="#FFFD8B" 
                        tick={{ fontSize: 12, fill: "#e8f4a8" }}
                      />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: 'var(--card)',
                          border: '2px solid #4C763B',
                          borderRadius: '0.75rem',
                          boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                        }}
                        formatter={(value: any, name: string) => {
                          if (name === 'Revenue') return [`₱${Number(value).toLocaleString()}`, name];
                          return [value, name];
                        }}
                      />
                      <Area 
                        yAxisId="left"
                        type="monotone" 
                        dataKey="revenue" 
                        stroke="#4C763B" 
                        strokeWidth={3}
                        fill="url(#revenueGradient)" 
                        name="Revenue"
                      />
                      <Line 
                        yAxisId="right"
                        type="monotone" 
                        dataKey="orders" 
                        stroke="#043915" 
                        strokeWidth={2}
                        dot={{ fill: '#FFFD8B', r: 4, strokeWidth: 2, stroke: '#043915' }}
                        name="Orders"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Categories Tab */}
        <TabsContent value="categories">
          <Card className="border-2 overflow-hidden">
            <CardHeader className="bg-gradient-to-r from-[#B0CE88]/5 to-[#4C763B]/5 pb-6">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-2xl">Revenue by Category</CardTitle>
                  <CardDescription className="mt-1">Product category performance breakdown</CardDescription>
                </div>
                <div className="p-3 bg-gradient-to-br from-[#B0CE88] to-[#4C763B] rounded-xl">
                  <Package className="size-6 text-white" />
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              {categoryChartData.length === 0 ? (
                <div className="text-center py-20">
                  <div className="inline-flex items-center justify-center w-20 h-20 rounded-full mb-4 bg-gradient-to-br from-[#B0CE88] to-[#4C763B]">
                    <Package className="size-10 text-white" />
                  </div>
                  <h3 className="text-xl mb-2">No Category Data</h3>
                  <p className="text-muted-foreground max-w-sm mx-auto mb-4">
                    Category breakdown will appear here once you have orders.
                  </p>
                  <Badge variant="outline" className="border-[#B0CE88] text-[#4C763B]">
                    <Package className="size-3 mr-1" />
                    Awaiting Orders
                  </Badge>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {/* Pie Chart */}
                  <div>
                    <ResponsiveContainer width="100%" height={400}>
                      <PieChart>
                        <Pie
                          data={categoryChartData}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                          outerRadius={140}
                          fill="#8884d8"
                          dataKey="value"
                        >
                          {categoryChartData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip 
                          formatter={(value: number) => `₱${value.toLocaleString()}`}
                          contentStyle={{ 
                            backgroundColor: 'var(--card)',
                            border: '2px solid #B0CE88',
                            borderRadius: '0.75rem',
                            boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>

                  {/* Category Breakdown Table */}
                  <div className="space-y-3">
                    <h4 className="mb-4">Category Breakdown</h4>
                    {categoryChartData.map((category, index) => {
                      const percentage = (category.value / categoryChartData.reduce((sum, c) => sum + c.value, 0)) * 100;
                      return (
                        <div key={category.name} className="p-4 rounded-lg border-2 hover:shadow-md transition-shadow">
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-3">
                              <div 
                                className="w-4 h-4 rounded-full" 
                                style={{ backgroundColor: COLORS[index % COLORS.length] }}
                              />
                              <span className="">{category.name}</span>
                            </div>
                            <Badge variant="outline" style={{ 
                              backgroundColor: `${COLORS[index % COLORS.length]}20`,
                              borderColor: COLORS[index % COLORS.length]
                            }}>
                              {percentage.toFixed(1)}%
                            </Badge>
                          </div>
                          <div className="flex items-center justify-between text-sm text-muted-foreground ml-7">
                            <span>{category.count} units sold</span>
                            <span className="">₱{category.value.toLocaleString()}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Popular Products Tab */}
        <TabsContent value="products">
          <Card className="border-2 overflow-hidden">
            <CardHeader className="gradient-bg-primary pb-6">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-2xl text-primary-foreground">Top 5 Popular Products</CardTitle>
                  <CardDescription className="text-primary-foreground/80 mt-1">Best selling items by quantity and revenue</CardDescription>
                </div>
                <div className="p-3 bg-primary-foreground/20 rounded-xl backdrop-blur-sm">
                  <TrendingUp className="size-6 text-primary-foreground" />
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              {popularProducts.length === 0 ? (
                <div className="text-center py-20">
                  <div className="inline-flex items-center justify-center w-20 h-20 rounded-full mb-4" style={{ background: 'linear-gradient(135deg, #B0CE88 0%, #4C763B 100%)' }}>
                    <TrendingUp className="size-10 text-white" />
                  </div>
                  <h3 className="text-xl mb-2">No Product Data Yet</h3>
                  <p className="text-muted-foreground max-w-sm mx-auto mb-4">
                    Popular products will appear here once customers start ordering.
                  </p>
                  <Badge variant="outline" className="border-[#4C763B] text-[#4C763B]">
                    <Package className="size-3 mr-1" />
                    Awaiting Orders
                  </Badge>
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Top 3 Products Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {popularProducts.slice(0, 3).map((product, index) => (
                      <div key={product.name} className="p-5 rounded-xl border-2 hover:shadow-lg transition-all duration-300 relative overflow-hidden group">
                        <div className={`absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity ${
                          index === 0 ? 'bg-gradient-to-br from-[#FFFD8B]/10 to-[#B0CE88]/10' :
                          index === 1 ? 'bg-gradient-to-br from-[#B0CE88]/10 to-[#4C763B]/10' :
                          'bg-gradient-to-br from-[#4C763B]/10 to-[#043915]/10'
                        }`} />
                        <div className="relative z-10">
                          <div className="flex items-start justify-between mb-3">
                            <Badge 
                              variant="outline" 
                              className={
                                index === 0 
                                  ? "bg-[#FFFD8B] border-[#FFFD8B] text-[#043915]" 
                                  : index === 1 
                                  ? "bg-[#B0CE88] border-[#B0CE88] text-[#043915]" 
                                  : "bg-[#4C763B] border-[#4C763B] text-white"
                              }
                            >
                              #{index + 1} Best Seller
                            </Badge>
                            <span className="text-xs text-muted-foreground">{product.count} sold</span>
                          </div>
                          <p className="mb-3 line-clamp-2 min-h-[3rem]">{product.name}</p>
                          <Separator className="my-3" />
                          <div className="flex items-baseline justify-between">
                            <span className="text-xs text-muted-foreground">Revenue</span>
                            <span className="text-lg text-[#4C763B]">₱{product.revenue.toLocaleString()}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Bar Chart */}
                  <div className="mt-8">
                    <h4 className="mb-4">Sales Comparison</h4>
                    <ResponsiveContainer width="100%" height={350}>
                      <BarChart data={popularProducts} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                        <defs>
                          <linearGradient id="productBarGradient" x1="0" y1="0" x2="1" y2="0">
                            <stop offset="0%" stopColor="#4C763B" stopOpacity={0.8}/>
                            <stop offset="100%" stopColor="#B0CE88" stopOpacity={0.9}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" opacity={0.3} />
                        <XAxis type="number" stroke="var(--muted-foreground)" tick={{ fontSize: 12, fill: "var(--muted-foreground)" }} />
                        <YAxis 
                          dataKey="name" 
                          type="category" 
                          width={150} 
                          stroke="var(--muted-foreground)" 
                          tick={{ fontSize: 13, fill: "var(--muted-foreground)" }}
                        />
                        <Tooltip 
                          contentStyle={{ 
                            backgroundColor: 'var(--card)',
                            border: '2px solid #4C763B',
                            borderRadius: '0.75rem',
                            boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                          }}
                          cursor={{ fill: 'var(--muted)', opacity: 0.1 }}
                          formatter={(value: any, name: string) => {
                            if (name === 'Units Sold') return [value, 'Units Sold'];
                            return [value, name];
                          }}
                        />
                        <Bar 
                          dataKey="count" 
                          fill="url(#productBarGradient)" 
                          name="Units Sold" 
                          radius={[0, 8, 8, 0]}
                          label={{ position: 'right', fill: 'var(--foreground)', fontSize: 12 }}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Status Breakdown Tab */}
        <TabsContent value="status">
          <Card className="border-2 overflow-hidden">
            <CardHeader className="bg-gradient-to-r from-[#4C763B]/5 via-[#B0CE88]/5 to-[#FFFD8B]/5 pb-6">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-2xl">Order Status Distribution</CardTitle>
                  <CardDescription className="mt-1">Current state of all orders in the system</CardDescription>
                </div>
                <div className="p-3 bg-gradient-to-br from-[#4C763B] to-[#043915] rounded-xl">
                  <Sparkles className="size-6 text-white" />
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              {statusData.length === 0 ? (
                <div className="text-center py-20">
                  <div className="inline-flex items-center justify-center w-20 h-20 rounded-full mb-4 bg-gradient-to-br from-[#B0CE88] to-[#4C763B]">
                    <Package className="size-10 text-white" />
                  </div>
                  <h3 className="text-xl mb-2">No Order Data</h3>
                  <p className="text-muted-foreground max-w-sm mx-auto mb-4">
                    Order status distribution will appear here once you have orders.
                  </p>
                  <Badge variant="outline" className="border-[#4C763B] text-[#4C763B]">
                    <Package className="size-3 mr-1" />
                    Awaiting Orders
                  </Badge>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {/* Pie Chart */}
                  <div>
                    <ResponsiveContainer width="100%" height={400}>
                      <PieChart>
                        <Pie
                          data={statusData}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                          outerRadius={140}
                          fill="#8884d8"
                          dataKey="value"
                        >
                          {statusData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip 
                          formatter={(value: number) => [`${value} orders`, 'Count']}
                          contentStyle={{ 
                            backgroundColor: 'var(--card)',
                            border: '2px solid #4C763B',
                            borderRadius: '0.75rem',
                            boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>

                  {/* Status Details */}
                  <div className="space-y-4">
                    <h4 className="mb-4">Status Details</h4>
                    
                    {/* Completed */}
                    <div className="p-5 rounded-xl border-2 border-[#4C763B]/30 bg-[#4C763B]/5">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className="p-2 rounded-lg bg-[#4C763B]">
                            <CheckCircle2 className="size-5 text-white" />
                          </div>
                          <div>
                            <p className="">Completed Orders</p>
                            <p className="text-xs text-muted-foreground mt-0.5">Successfully delivered</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-2xl text-[#4C763B]">{completedOrders}</p>
                          <p className="text-xs text-muted-foreground">
                            {orders.length > 0 ? ((completedOrders / orders.length) * 100).toFixed(1) : 0}%
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* In Progress */}
                    <div className="p-5 rounded-xl border-2 border-[#B0CE88]/30 bg-[#B0CE88]/5">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className="p-2 rounded-lg bg-[#B0CE88]">
                            <Clock className="size-5 text-[#043915]" />
                          </div>
                          <div>
                            <p className="">In Progress Orders</p>
                            <p className="text-xs text-muted-foreground mt-0.5">Currently being processed</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-2xl text-[#B0CE88]">{inProgressOrders}</p>
                          <p className="text-xs text-muted-foreground">
                            {orders.length > 0 ? ((inProgressOrders / orders.length) * 100).toFixed(1) : 0}%
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Pending */}
                    <div className="p-5 rounded-xl border-2 border-[#FFFD8B] bg-[#FFFD8B]/10">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className="p-2 rounded-lg bg-[#FFFD8B]">
                            <Package className="size-5 text-[#043915]" />
                          </div>
                          <div>
                            <p className="">Pending Orders</p>
                            <p className="text-xs text-muted-foreground mt-0.5">Awaiting confirmation</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-2xl text-[#043915]">{pendingOrders}</p>
                          <p className="text-xs text-muted-foreground">
                            {orders.length > 0 ? ((pendingOrders / orders.length) * 100).toFixed(1) : 0}%
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Canceled */}
                    {canceledOrders > 0 && (
                      <div className="rounded-xl border-2 border-red-200 bg-red-50 p-5 dark:border-red-900/80 dark:bg-red-950/45">
                        <div className="mb-3 flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="rounded-lg bg-red-100 p-2 dark:bg-red-900/60">
                              <XCircle className="size-5 text-red-600 dark:text-red-400" />
                            </div>
                            <div>
                              <p className="font-medium text-red-950 dark:text-red-50">Canceled Orders</p>
                              <p className="mt-0.5 text-xs text-red-900/85 dark:text-red-200/95">Rejected or canceled</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-2xl text-red-600 dark:text-red-400">{canceledOrders}</p>
                            <p className="text-xs text-red-900/80 dark:text-red-200/90">
                              {orders.length > 0 ? ((canceledOrders / orders.length) * 100).toFixed(1) : 0}%
                            </p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
