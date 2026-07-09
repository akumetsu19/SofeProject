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
  const API_BASE = (import.meta as any).env?.VITE_API_BASE_URL || "http://localhost:5000/api";
  const { user } = useAuth();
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
        image: confirmProduct.image,
        description: confirmProduct.description,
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

  const handleCheckout = async (orderData: {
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
      paymentMethod: orderData.paymentMethod === "pickup" ? "pickup" : orderData.paymentMethod,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    try {
      // Persist to backend so OrderTracking (DB-backed) reflects the new order
      const looksLikeObjectId = (value: any) =>
        typeof value === "string" && /^[a-f\d]{24}$/i.test(value);

      const payload: any = {
        email: orderData.customerInfo.email,
        phone: orderData.customerInfo.phone,
        shippingAddress: orderData.customerInfo.address || "N/A",
        items: cartItems.map((it) => ({
          productName: it.productName,
          quantity: it.quantity,
          price: it.price,
          variant: it.size,
        })),
        subtotal: newOrder.total,
        total: newOrder.total,
        status: "pending",
        pickupInStore: orderData.paymentMethod === "pickup",
        paymentMethod: orderData.paymentMethod === "pickup" ? "pickup" : orderData.paymentMethod,
      };

      if (looksLikeObjectId(user?.id)) {
        payload.user = user?.id;
      }

      payload.items = cartItems.map((it) => {
        const base: any = {
          productName: it.productName,
          quantity: it.quantity,
          price: it.price,
          variant: it.size,
        };

        // Only send product ObjectId if it is a valid Mongo ObjectId.
        // Mock product IDs like "1" will fail backend validation.
        if (looksLikeObjectId(it.productId)) {
          base.product = it.productId;
        }

        return base;
      });

      const res = await fetch(`${API_BASE}/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        const created = await res.json();
        const persistedOrder: Order = {
          ...newOrder,
          id: created._id || created.id || newOrder.id,
          createdAt: created.createdAt ? new Date(created.createdAt) : newOrder.createdAt,
          updatedAt: created.updatedAt ? new Date(created.updatedAt) : newOrder.updatedAt,
          status: ((): OrderStatus => {
            const s = String(created.status || "pending");
            if (s === "processing") return "in-progress" as OrderStatus;
            if (s === "cancelled") return "canceled" as OrderStatus;
            return s as OrderStatus;
          })(),
        };
        setOrders((prev) => [persistedOrder, ...prev]);
        toast.success("Order placed successfully!", {
          description: `Order ID: ${persistedOrder.id}. We'll contact you soon!`,
          duration: 4000,
          icon: "🎉",
        });
      } else {
        // Fallback to local-only order if backend fails
        setOrders((prev) => [newOrder, ...prev]);
        toast.success("Order placed successfully!", {
          description: `Order ID: ${newOrder.id}. We'll contact you soon!`,
          duration: 4000,
          icon: "🎉",
        });
      }
    } catch {
      // Fallback to local-only order if backend fails
      setOrders((prev) => [newOrder, ...prev]);
      toast.success("Order placed successfully!", {
        description: `Order ID: ${newOrder.id}. We'll contact you soon!`,
        duration: 4000,
        icon: "🎉",
      });
    }

    setCartItems([]);
    setIsCartOpen(false);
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
        image: product.image,
        description: product.description,
      };
      setCartItems([...cartItems, newItem]);
      toast.success(`${product.name} added to cart`, {
        icon: "🛒",
      });
    }
  };

  const handleCustomOrder = async (orderData: any) => {
    const newOrder: Order = {
      id: `ORD-${String(orders.length + 1).padStart(3, "0")}`,
      customerName: user?.name || "Custom Order",
      customerEmail: user?.email || "customer@example.com",
      customerPhone: user?.phone || "555-0000",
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
      paymentMethod: orderData.paymentMethod || "cash",
      createdAt: new Date(),
      updatedAt: new Date(),
      isCustomOrder: true,
    };

    try {
      const payload: any = {
        requestDetails: `Custom ${orderData.category} - Size: ${orderData.size || "N/A"} - Qty: ${orderData.quantity}`,
        aiPrompt: orderData.notes || "",
        aiResult: "",
        status: "pending",
        quantity: Number(orderData.quantity) || 1,
        pricePerPiece: 0,
        total: 0,
        attachments: orderData.attachments || [],
        paymentMethod: orderData.paymentMethod || "cash",
        gcashRefNumber: orderData.gcashRefNumber || undefined,
        gcashRegisteredName: orderData.gcashRegisteredName || undefined,
        gcashProofImage: orderData.gcashProofImage || undefined,
      };

      if (user?.id) {
        payload.userId = user.id;
      }

      const res = await fetch(`${API_BASE}/custom-orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        const created = await res.json();
        newOrder.id = created._id || created.id || newOrder.id;
      }
    } catch {
      // Fallback to local-only order if backend fails
    }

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

  const handleAddProduct = async (product: Omit<Product, "id">) => {
    try {
      const payload: any = {
        ...product,
        isActive: "true",
        variant: "default",
        baseCost: "0",
        price: String(product.price),
      };

      const res = await fetch(`${API_BASE}/products`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error("Failed to create product");

      const data = await res.json();
      const created = data?.product || data;

      const newProduct: Product = {
        id: created._id || created.id,
        name: created.name,
        category: created.category,
        price: Number(created.price) || product.price,
        description: created.description,
        image: product.image,
        sizes: product.sizes,
        materials: product.materials,
        inStock: product.inStock,
        tags: product.tags,
        brand: product.brand,
        soldCount: product.soldCount,
      };

      setProducts((prev) => [...prev, newProduct]);

      if (data?.inventoryItem) {
        const inv = data.inventoryItem;
        const newInventoryItem: InventoryItem = {
          id: inv._id || inv.id,
          name: inv.name,
          category: inv.category,
          currentStock: Number(inv.currentStock) || 0,
          minStock: Number(inv.minStock) || 10,
          unit: inv.unit || "pieces",
        };
        setInventory((prev) => [...prev, newInventoryItem]);
      }

      toast.success("Product added successfully");
    } catch (e: any) {
      toast.error(e?.message || "Failed to create product");
    }
  };

  const handleUpdateProduct = async (
    id: string,
    updates: Partial<Product>,
  ) => {
    try {
      const existing = products.find((p) => p.id === id);
      if (!existing) return;

      const payload: any = {
        name: updates.name ?? existing.name,
        description: updates.description ?? existing.description,
        category: updates.category ?? existing.category,
        price: String(updates.price ?? existing.price),
        image: updates.image ?? existing.image,
        isActive: "true",
        variant: "default",
        baseCost: "0",
      };

      const res = await fetch(`${API_BASE}/products/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to update product");
      const updated = await res.json();

      setProducts((prev) =>
        prev.map((p) =>
          p.id === id
            ? {
                ...p,
                ...updates,
                name: updated.name ?? updates.name ?? p.name,
                category: updated.category ?? updates.category ?? p.category,
                price: Number(updated.price) || updates.price || p.price,
                description: updated.description ?? updates.description ?? p.description,
                image: updated.image ?? updates.image ?? p.image,
              }
            : p,
        ),
      );

      // Best-effort: update matching inventory item in local state (DB sync handled elsewhere)
      setInventory((prev) =>
        prev.map((it) =>
          it.id === id
            ? {
                ...it,
                name: updates.name ?? it.name,
                category: (updates.category as any) ?? it.category,
              }
            : it,
        ),
      );

      toast.success("Product updated successfully");
    } catch (e: any) {
      toast.error(e?.message || "Failed to update product");
    }
  };

  const handleDeleteProduct = async (id: string) => {
    try {
      const productToDelete = products.find((p) => p.id === id);
      const res = await fetch(`${API_BASE}/products/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete product");

      setProducts((prev) => prev.filter((p) => p.id !== id));
      setInventory((prev) =>
        prev.filter(
          (it) => it.id !== id && (!productToDelete || it.name !== productToDelete.name),
        ),
      );

      // Best-effort refresh inventory from backend so InventoryManagement reflects the delete
      try {
        const invRes = await fetch(`${API_BASE}/inventory`);
        if (invRes.ok) {
          const inventoryData = await invRes.json();
          const mappedInventory: InventoryItem[] = (Array.isArray(inventoryData) ? inventoryData : []).map((it: any) => ({
            id: it._id || it.id,
            name: it.name,
            category: it.category,
            unit: it.unit,
            currentStock: Number(it.currentStock) || 0,
            minStock: Number(it.minStock) || 0,
          }));
          if (mappedInventory.length > 0) {
            setInventory(mappedInventory);
          }
        }
      } catch {
        // ignore refresh errors
      }

      toast.success("Product deleted successfully");
    } catch (e: any) {
      toast.error(e?.message || "Failed to delete product");
    }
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

  // Role guard: if role is missing/unknown, force logout to avoid exposing either UI.
  if (!isAdmin && !isCustomer) {
    logout();
    return <LoginPage preSelectedRole={null} />;
  }

  // Role guard: prevent stale page/tab state from leaking across roles.
  // E.g. if someone logs in as admin after being a customer, ensure customer-only pages are reset.
  if (isAdmin && userPage !== "home") {
    // admin doesn't use userPage routing
    setUserPage("home");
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
              onRequestCustomQuote={() => setUserPage("custom-order")}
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
