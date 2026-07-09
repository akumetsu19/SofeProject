export type OrderStatus = 'pending' | 'quoted' | 'confirmed' | 'in-progress' | 'ready' | 'completed' | 'canceled';

export type ProductCategory = 'crochet' | 'bouquets' | 'planners' | 'lanyards' | 'business-cards' | 'flyers' | 'tarpaulins' | 'stickers' | 'shirts' | 'mugs';

export interface Product {
  id: string;
  name: string;
  category: ProductCategory;
  price: number;
  description: string;
  image: string;
  sizes?: string[];
  materials?: string[];
  inStock: boolean;
  tags?: string[];
  brand?: string;
  soldCount?: number;
}

export interface OrderItem {
  productId: string;
  productName: string;
  quantity: number;
  price: number;
  size?: string;
  material?: string;
  image?: string;
  description?: string;
  customDesign?: string;
  customNotes?: string;
}

export interface Order {
  id: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  items: OrderItem[];
  total: number;
  status: OrderStatus;
  pickupInStore: boolean;
  createdAt: Date;
  updatedAt: Date;
  isCustomOrder?: boolean;
  paymentMethod?: string;
  gcashRefNumber?: string;
  gcashRegisteredName?: string;
  gcashProofImage?: string;
  pricePerPiece?: number;
  customQuantity?: number;
}

export interface InventoryItem {
  id: string;
  name: string;
  category: string;
  currentStock: number;
  minStock: number;
  unit: string;
}

export interface SalesReport {
  period: 'daily' | 'weekly' | 'monthly';
  totalRevenue: number;
  totalOrders: number;
  popularProducts: { name: string; count: number }[];
  categoryBreakdown: { category: string; revenue: number }[];
}

export interface Tag {
  id: string;
  name: string;
  color?: string;
}

export interface AdminSettings {
  tags: Tag[];
  brands: string[];
}
