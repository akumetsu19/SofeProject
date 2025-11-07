import { useState, useEffect } from "react";
import { ThemeProvider } from "./components/ThemeProvider";
import {
  AuthProvider,
  useAuth,
} from "./components/AuthProvider";
import { LoginPage } from "./components/LoginPage";
import { Navigation } from "./components/Navigation";
import { UserNavigation } from "./components/UserNavigation";
import { AdminNavigation } from "./components/AdminNavigation";
import { HomePage } from "./components/HomePage";
import { ProductCatalog } from "./components/ProductCatalog";
import { ProductDetailModal } from "./components/ProductDetailModal";
import { AIDesignWorkspace } from "./components/AIDesignWorkspace";
import { CustomOrderForm } from "./components/CustomOrderForm";
import { CartSlideIn } from "./components/CartSlideIn";
import { CheckoutPage } from "./components/CheckoutPage";
import { OrderTracking } from "./components/OrderTracking";
import { ShopDetails } from "./components/ShopDetails";
import { PreviousWorks } from "./components/PreviousWorks";
import { AboutUs } from "./components/AboutUs";
import { ProfileEdit } from "./components/ProfileEdit";
import { ConfirmAddToCartDialog } from "./components/ConfirmAddToCartDialog";
import { AdminDashboard } from "./components/AdminDashboard";
import { ProductManagement } from "./components/ProductManagement";
import { InventoryManagement } from "./components/InventoryManagement";
import { ReportsAnalytics } from "./components/ReportsAnalytics";
import { UserManagement } from "./components/UserManagement";
import { TagManagement } from "./components/TagManagement";
import {
  mockProducts,
  mockOrders,
  mockInventory,
} from "./lib/mockData";
import {
  Product,
  ProductCategory,
  Order,
  OrderItem,
  OrderStatus,
  InventoryItem,
  Tag,
} from "./lib/types";
import { Toaster } from "./components/ui/sonner";
import { toast } from "sonner@2.0.3";

function AppContent() {
  const { isAuthenticated, isAdmin, isCustomer, login, logout } =
    useAuth();
  const [selectedRole, setSelectedRole] = useState<
    "customer" | "admin" | null
  >(null);
  const [userPage, setUserPage] = useState<
    | "home"
    | "catalog"
    | "ai-workspace"
    | "custom-order"
    | "track-order"
    | "shop-details"
    | "previous-works"
    | "about-us"
    | "checkout"
    | "profile"
  >("home");
  const [adminTab, setAdminTab] = useState<
    "dashboard" | "products" | "inventory" | "reports" | "users"
  >("dashboard");

  const [products, setProducts] =
    useState<Product[]>(mockProducts);
  const [orders, setOrders] = useState<Order[]>(mockOrders);
  const [inventory, setInventory] =
    useState<InventoryItem[]>(mockInventory);
  
  // Tags and Brands state
  const [tags, setTags] = useState<Tag[]>([
    { id: 'tag-1', name: 'handmade' },
    { id: 'tag-2', name: 'crochet' },
    { id: 'tag-3', name: 'gift' },
    { id: 'tag-4', name: 'printing' },
    { id: 'tag-5', name: 'business' },
    { id: 'tag-6', name: 'professional' },
    { id: 'tag-7', name: 'special' },
    { id: 'tag-8', name: 'money' },
    { id: 'tag-9', name: 'celebration' },
    { id: 'tag-10', name: 'planner' },
    { id: 'tag-11', name: 'custom' },
    { id: 'tag-12', name: 'aesthetic' },
    { id: 'tag-13', name: 'lanyard' },
    { id: 'tag-14', name: 'bouquet' },
  ]);
  const [brands, setBrands] = useState<string[]>([
    'CraftyNeth',
    'PrintCraft',
  ]);

  // Categories state
  const [categories, setCategories] = useState<Array<{ value: ProductCategory; label: string }>>([
    { value: 'crochet', label: 'Crochet' },
    { value: 'bouquets', label: 'Bouquets' },
    { value: 'planners', label: 'Planners' },
    { value: 'lanyards', label: 'Lanyards' },
    { value: 'business-cards', label: 'Business Cards' },
    { value: 'flyers', label: 'Flyers' },
    { value: 'tarpaulins', label: 'Tarpaulins' },
    { value: 'stickers', label: 'Stickers' },
    { value: 'shirts', label: 'T-Shirts' },
    { value: 'mugs', label: 'Mugs' },
  ]);

  const [selectedCategory, setSelectedCategory] = useState<
    ProductCategory | "all"
  >("all");
  const [selectedProduct, setSelectedProduct] =
    useState<Product | null>(null);
  const [cartItems, setCartItems] = useState<OrderItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Confirm dialog state
  const [confirmProduct, setConfirmProduct] =
    useState<Product | null>(null);
  const [confirmOptions, setConfirmOptions] = useState<
    | { size?: string; material?: string; quantity: number }
    | undefined
  >();

  // Keyboard shortcut: Ctrl+Shift+C to logout and return to customer login
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && e.key === 'C') {
        e.preventDefault();
        if (isAuthenticated) {
          logout();
          setSelectedRole(null);
          toast.info('Logged out. Returning to login page...', {
            duration: 2000,
          });
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isAuthenticated, logout]);

  // User Actions
  const handleCategorySelect = (
    category: ProductCategory | "all",
  ) => {
    setSelectedCategory(category);
    setUserPage("catalog");
  };

  const handleAddToCart = (
    product: Product,
    quantityOrOptions?: number | {
      size?: string;
      material?: string;
      quantity: number;
    },
  ) => {
    // Handle both direct quantity and options object
    const options = typeof quantityOrOptions === 'number' 
      ? { quantity: quantityOrOptions }
      : quantityOrOptions;
    
    // Show confirmation dialog
    setConfirmProduct(product);
    setConfirmOptions(options);
  };

  const handleConfirmAddToCart = (selectedPrice?: number, selectedTierInfo?: string) => {
    if (!confirmProduct) return;

    const quantityToAdd = confirmOptions?.quantity || 1;
    const sizeToAdd = confirmOptions?.size;
    const materialToAdd = selectedTierInfo || confirmOptions?.material;
    const priceToUse = selectedPrice || confirmProduct.price;

    // Check if the same product (with same size/material) already exists in cart
    const existingItemIndex = cartItems.findIndex(
      (item) =>
        item.productId === confirmProduct.id &&
        item.size === sizeToAdd &&
        item.material === materialToAdd,
    );

    if (existingItemIndex !== -1) {
      // Product exists, update quantity
      const updatedCart = [...cartItems];
      updatedCart[existingItemIndex].quantity += quantityToAdd;
      setCartItems(updatedCart);

      toast.success(
        `${confirmProduct.name} quantity updated in cart`,
        {
          duration: 2000,
          icon: "✓",
        },
      );
    } else {
      // Product doesn't exist, add new item
      const newItem: OrderItem = {
        productId: confirmProduct.id,
        productName: confirmProduct.name,
        quantity: quantityToAdd,
        price: priceToUse,
        size: sizeToAdd,
        material: materialToAdd,
      };
      setCartItems([...cartItems, newItem]);

      toast.success(`${confirmProduct.name} added to cart`, {
        duration: 2000,
        icon: "🛒",
      });
    }

    setConfirmProduct(null);
    setConfirmOptions(undefined);
    // Open cart slide-in for quick review
    setTimeout(() => setIsCartOpen(true), 300);
  };

  const handleCancelAddToCart = () => {
    setConfirmProduct(null);
    setConfirmOptions(undefined);
  };

  const handleUpdateCartQuantity = (
    index: number,
    quantity: number,
  ) => {
    const updated = [...cartItems];
    updated[index].quantity = quantity;
    setCartItems(updated);
  };

  const handleRemoveFromCart = (index: number) => {
    setCartItems(cartItems.filter((_, i) => i !== index));
    toast.success("Item removed from cart");
  };

  const handleProceedToCheckout = () => {
    setUserPage("checkout");
  };

  const handleCheckout = (orderData: {
    customerInfo: {
      name: string;
      email: string;
      phone: string;
      address?: string;
    };
    paymentMethod: string;
  }) => {
    const newOrder: Order = {
      id: `ORD-${String(orders.length + 1).padStart(3, "0")}`,
      customerName: orderData.customerInfo.name,
      customerEmail: orderData.customerInfo.email,
      customerPhone: orderData.customerInfo.phone,
      items: cartItems,
      total: cartItems.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0,
      ),
      status: "pending",
      pickupInStore: orderData.paymentMethod === "pickup",
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    setOrders([newOrder, ...orders]);
    setCartItems([]);
    setIsCartOpen(false);
    toast.success("Order placed successfully!", {
      description: `Order ID: ${newOrder.id}. We'll contact you soon!`,
      duration: 4000,
      icon: "🎉",
    });
    setUserPage("track-order");
  };

  const handleAddSuggestedProduct = (product: Product) => {
    // Add suggested product to cart with default options
    const existingItemIndex = cartItems.findIndex(
      (item) => item.productId === product.id && !item.size,
    );

    if (existingItemIndex !== -1) {
      const updatedCart = [...cartItems];
      updatedCart[existingItemIndex].quantity += 1;
      setCartItems(updatedCart);
      toast.success(`${product.name} quantity updated`, {
        icon: "✓",
      });
    } else {
      const newItem: OrderItem = {
        productId: product.id,
        productName: product.name,
        quantity: 1,
        price: product.price,
      };
      setCartItems([...cartItems, newItem]);
      toast.success(`${product.name} added to cart`, {
        icon: "🛒",
      });
    }
  };

  const handleCustomOrder = (orderData: any) => {
    const newOrder: Order = {
      id: `ORD-${String(orders.length + 1).padStart(3, "0")}`,
      customerName: "Custom Order",
      customerEmail: "customer@example.com",
      customerPhone: "555-0000",
      items: [
        {
          productId: "custom",
          productName: `Custom ${orderData.category}`,
          quantity: orderData.quantity,
          price: 0,
          customNotes: orderData.notes,
        },
      ],
      total: 0,
      status: "pending",
      pickupInStore: true,
      createdAt: new Date(),
      updatedAt: new Date(),
      isCustomOrder: true,
    };
    setOrders([newOrder, ...orders]);
    toast.success("Custom order submitted!", {
      description: `Order ID: ${newOrder.id}. We'll contact you with a quote.`,
    });
    setUserPage("track-order");
  };

  // Admin Actions
  const handleUpdateOrderStatus = (
    orderId: string,
    status: OrderStatus,
  ) => {
    setOrders(
      orders.map((order) =>
        order.id === orderId
          ? { ...order, status, updatedAt: new Date() }
          : order,
      ),
    );
    toast.success(`Order ${orderId} updated to ${status}`);
  };

  const handleAddProduct = (product: Omit<Product, "id">) => {
    const newProduct: Product = {
      ...product,
      id: String(products.length + 1),
    };
    setProducts([...products, newProduct]);
    toast.success("Product added successfully");
  };

  const handleUpdateProduct = (
    id: string,
    updates: Partial<Product>,
  ) => {
    setProducts(
      products.map((p) =>
        p.id === id ? { ...p, ...updates } : p,
      ),
    );
    toast.success("Product updated successfully");
  };

  const handleDeleteProduct = (id: string) => {
    setProducts(products.filter((p) => p.id !== id));
    toast.success("Product deleted successfully");
  };

  // Tag and Brand handlers
  const handleAddTag = (tag: Tag) => {
    setTags([...tags, tag]);
  };

  const handleDeleteTag = (tagId: string) => {
    setTags(tags.filter(t => t.id !== tagId));
  };

  const handleAddBrand = (brand: string) => {
    setBrands([...brands, brand]);
  };

  const handleDeleteBrand = (brand: string) => {
    setBrands(brands.filter(b => b !== brand));
  };

  // Category handlers
  const handleAddCategory = (category: { value: string; label: string }) => {
    setCategories([...categories, category as { value: ProductCategory; label: string }]);
  };

  const handleDeleteCategory = (value: string) => {
    setCategories(categories.filter(c => c.value !== value));
  };

  const handleUpdateInventory = (
    id: string,
    amount: number,
  ) => {
    setInventory(
      inventory.map((item) =>
        item.id === id
          ? {
              ...item,
              currentStock: Math.max(
                0,
                item.currentStock + amount,
              ),
            }
          : item,
      ),
    );
    toast.success("Inventory updated");
  };

  // Show login page if not authenticated
  if (!isAuthenticated) {
    return <LoginPage preSelectedRole={selectedRole} />;
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation
        cartItemCount={cartItems.length}
        onCartClick={() => setIsCartOpen(true)}
        onProfileClick={() => setUserPage("profile")}
      />

      {isCustomer ? (
        <div className="min-h-screen flex flex-col">
          {userPage !== "checkout" && (
            <UserNavigation
              currentPage={userPage}
              onPageChange={setUserPage}
            />
          )}

          {userPage === "home" && (
            <HomePage
              onCategorySelect={handleCategorySelect}
              onAIWorkspaceClick={() =>
                setUserPage("ai-workspace")
              }
              onNavigateToPage={setUserPage}
            />
          )}

          {userPage === "catalog" && (
            <ProductCatalog
              products={products}
              selectedCategory={selectedCategory}
              onAddToCart={handleAddToCart}
              onViewDetails={setSelectedProduct}
              onBack={() => setUserPage("home")}
            />
          )}

          {userPage === "shop-details" && <ShopDetails />}

          {userPage === "previous-works" && <PreviousWorks />}

          {userPage === "about-us" && <AboutUs />}

          {userPage === "profile" && <ProfileEdit />}

          {userPage === "ai-workspace" && (
            <AIDesignWorkspace
              onBack={() => setUserPage("home")}
            />
          )}

          {userPage === "custom-order" && (
            <CustomOrderForm
              onBack={() => setUserPage("home")}
              onSubmit={handleCustomOrder}
            />
          )}

          {userPage === "track-order" && (
            <OrderTracking
              orders={orders}
              onBack={() => setUserPage("home")}
            />
          )}

          {userPage === "checkout" && (
            <CheckoutPage
              items={cartItems}
              onBack={() => {
                setUserPage("home");
                setIsCartOpen(true);
              }}
              onPlaceOrder={handleCheckout}
            />
          )}

          <ProductDetailModal
            product={selectedProduct}
            open={selectedProduct !== null}
            onClose={() => setSelectedProduct(null)}
            onAddToCart={handleAddToCart}
          />

          <ConfirmAddToCartDialog
            open={confirmProduct !== null}
            product={confirmProduct}
            onConfirm={handleConfirmAddToCart}
            onCancel={handleCancelAddToCart}
          />

          <CartSlideIn
            open={isCartOpen}
            onClose={() => setIsCartOpen(false)}
            items={cartItems}
            onUpdateQuantity={handleUpdateCartQuantity}
            onRemoveItem={handleRemoveFromCart}
            onProceedToCheckout={handleProceedToCheckout}
            suggestedProducts={products
              .filter(
                (p) =>
                  !cartItems.some(
                    (item) => item.productId === p.id,
                  ) && p.inStock,
              )
              .slice(0, 3)}
            onAddSuggested={handleAddSuggestedProduct}
            onNavigateToProducts={() => setUserPage("catalog")}
          />
        </div>
      ) : (
        <>
          <AdminNavigation
            currentTab={adminTab}
            onTabChange={setAdminTab}
          />

          {adminTab === "dashboard" && (
            <AdminDashboard
              orders={orders}
              onUpdateOrderStatus={handleUpdateOrderStatus}
            />
          )}

          {adminTab === "products" && (
            <ProductManagement
              products={products}
              onAddProduct={handleAddProduct}
              onUpdateProduct={handleUpdateProduct}
              onDeleteProduct={handleDeleteProduct}
              categories={categories}
              onAddCategory={handleAddCategory}
              onDeleteCategory={handleDeleteCategory}
            />
          )}

          {adminTab === "inventory" && (
            <InventoryManagement
              inventory={inventory}
              onUpdateStock={handleUpdateInventory}
            />
          )}

          {adminTab === "reports" && (
            <ReportsAnalytics orders={orders} />
          )}

          {adminTab === "users" && <UserManagement />}
        </>
      )}

      <Toaster />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </ThemeProvider>
  );
}