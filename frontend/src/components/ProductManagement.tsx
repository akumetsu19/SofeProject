import { useState, useRef, useEffect } from 'react';
import { Product, ProductCategory } from '../lib/types';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from './ui/dialog';
import { Pencil, Trash2, Plus, FolderPlus, Package, FolderOpen, Upload } from 'lucide-react';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { toast } from 'sonner';

interface ProductManagementProps {
  products: Product[];
  onAddProduct: (product: Omit<Product, 'id'>) => void;
  onUpdateProduct: (id: string, product: Partial<Product>) => void;
  onDeleteProduct: (id: string) => void;
  categories: Array<{ value: ProductCategory; label: string }>;
  onAddCategory: (category: { value: string; label: string }) => void;
  onDeleteCategory: (value: string) => void;
}

export function ProductManagement({ 
  products, 
  onAddProduct, 
  onUpdateProduct, 
  onDeleteProduct,
  categories,
  onAddCategory,
  onDeleteCategory
}: ProductManagementProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isCategoryDialogOpen, setIsCategoryDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formData, setFormData] = useState<Partial<Product>>({
    name: '',
    category: 'shirts',
    price: 0,
    description: '',
    image: '',
    inStock: true,
  });

  const [newCategoryValue, setNewCategoryValue] = useState('');
  const [newCategoryLabel, setNewCategoryLabel] = useState('');
  const imageFileInputRef = useRef<HTMLInputElement>(null);

  const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

  useEffect(() => {
    if (isDialogOpen && imageFileInputRef.current) {
      imageFileInputRef.current.value = '';
    }
  }, [isDialogOpen, editingProduct]);

  const handleImageFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Please choose an image file');
      e.target.value = '';
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      toast.error('Image must be 5MB or smaller');
      e.target.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      setFormData((prev) => ({ ...prev, image: reader.result as string }));
    };
    reader.readAsDataURL(file);
  };

  const handleOpenDialog = (product?: Product) => {
    if (product) {
      setEditingProduct(product);
      setFormData(product);
    } else {
      setEditingProduct(null);
      setFormData({
        name: '',
        category: categories[0]?.value || 'shirts',
        price: 0,
        description: '',
        image: '',
        inStock: true,
      });
    }
    setIsDialogOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.image?.trim()) {
      toast.error('Please upload a product photo');
      return;
    }
    if (editingProduct) {
      onUpdateProduct(editingProduct.id, formData);
    } else {
      onAddProduct(formData as Omit<Product, 'id'>);
    }
    setIsDialogOpen(false);
  };

  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategoryValue.trim() || !newCategoryLabel.trim()) {
      toast.error('Please fill in both fields');
      return;
    }

    // Convert to kebab-case
    const value = newCategoryValue.toLowerCase().replace(/\s+/g, '-');
    
    // Check if exists
    if (categories.some(c => c.value === value)) {
      toast.error('Category already exists');
      return;
    }

    onAddCategory({ value, label: newCategoryLabel });
    setNewCategoryValue('');
    setNewCategoryLabel('');
    setIsCategoryDialogOpen(false);
    toast.success('Category added successfully');
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <Tabs defaultValue="products" className="w-full">
        <TabsList className="mb-8">
          <TabsTrigger value="products">Products</TabsTrigger>
          <TabsTrigger value="categories">Categories</TabsTrigger>
        </TabsList>

        {/* Products Tab */}
        <TabsContent value="products">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold mb-2">Product Management</h1>
              <p className="text-muted-foreground">Manage your product catalog and pricing</p>
            </div>
            <Button onClick={() => handleOpenDialog()} className="gradient-bg-primary">
              <Plus className="size-4 mr-2" />
              Add Product
            </Button>
          </div>

          <Card className="border-2">
            <CardHeader>
              <CardTitle className="text-2xl">All Products ({products.length})</CardTitle>
            </CardHeader>
            <CardContent>
              {products.length === 0 ? (
                <div className="text-center py-16">
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-muted mb-4">
                    <Package className="size-8 text-muted-foreground" />
                  </div>
                  <h3 className="text-xl font-semibold mb-2">No Products Yet</h3>
                  <p className="text-muted-foreground max-w-sm mx-auto mb-6">
                    Start building your catalog by adding your first product.
                  </p>
                  <Button onClick={() => handleOpenDialog()} className="gradient-bg-primary">
                    <Plus className="size-4 mr-2" />
                    Add Your First Product
                  </Button>
                </div>
              ) : (
                <div className="max-h-[70vh] overflow-y-auto pr-2 space-y-4">
                  {products.map(product => {
                    const hasMaterials = product.materials && product.materials.length > 0;
                    const hasSizes = product.sizes && product.sizes.length > 0;
                    
                    return (
                      <Card key={product.id} className="border-2 overflow-hidden hover:shadow-lg transition-shadow">
                        <CardContent className="p-0">
                          <div className="flex items-start gap-4 p-6">
                            {/* Product Image */}
                            <div className="w-24 h-24 rounded-lg overflow-hidden bg-muted flex-shrink-0 border-2 border-border">
                              {product.image && (
                                <img 
                                  src={product.image} 
                                  alt={product.name}
                                  className="w-full h-full object-cover"
                                />
                              )}
                            </div>

                            {/* Product Details */}
                            <div className="flex-1 min-w-0">
                              <div className="flex items-start justify-between gap-4 mb-3">
                                <div className="flex-1">
                                  <h3 className="text-lg font-semibold mb-1">{product.name}</h3>
                                  <div className="flex items-center gap-2 mb-2">
                                    <Badge variant="secondary" className="capitalize text-xs">
                                      {categories.find(c => c.value === product.category)?.label || product.category}
                                    </Badge>
                                    <Badge variant={product.inStock ? 'default' : 'secondary'} className={`${product.inStock ? 'bg-accent text-accent-foreground' : ''} text-xs`}>
                                      {product.inStock ? 'In Stock' : 'Out of Stock'}
                                    </Badge>
                                    {product.brand && (
                                      <Badge variant="outline" className="text-xs">
                                        {product.brand}
                                      </Badge>
                                    )}
                                  </div>
                                  <p className="text-sm text-muted-foreground line-clamp-2">{product.description}</p>
                                </div>

                                {/* Action Buttons */}
                                <div className="flex gap-2 flex-shrink-0">
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => handleOpenDialog(product)}
                                    className="hover:bg-primary/10"
                                  >
                                    <Pencil className="size-4" />
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => onDeleteProduct(product.id)}
                                    className="hover:bg-destructive/10 hover:text-destructive"
                                  >
                                    <Trash2 className="size-4" />
                                  </Button>
                                </div>
                              </div>

                              {/* Pricing & Materials Section */}
                              <div className="space-y-3 mt-4 pt-4 border-t border-border/50">
                                {/* Base Price */}
                                {!hasMaterials && (
                                  <div className="inline-flex items-center gap-2 bg-gradient-to-r from-primary/10 to-accent/10 px-4 py-2 rounded-lg border border-primary/20">
                                    <span className="text-sm text-muted-foreground">Base Price:</span>
                                    <span className="text-lg font-bold text-primary">₱{product.price.toFixed(2)}</span>
                                  </div>
                                )}

                                {/* Materials/Variants */}
                                {hasMaterials && (
                                  <div>
                                    <p className="text-xs font-semibold text-muted-foreground mb-2.5 uppercase tracking-wide">Variants & Pricing</p>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                                      {product.materials!.map((material, idx) => {
                                        const parts = material.split(' - ');
                                        const variant = parts[0];
                                        const price = parts[1] || '';
                                        
                                        return (
                                          <div 
                                            key={idx}
                                            className="flex items-center justify-between bg-gradient-to-br from-muted/80 to-muted/40 px-3 py-2.5 rounded-lg border border-border hover:border-primary/30 transition-colors"
                                          >
                                            <span className="text-sm text-foreground font-medium">{variant}</span>
                                            {price && <span className="font-bold text-primary ml-2 text-sm">{price}</span>}
                                          </div>
                                        );
                                      })}
                                    </div>
                                  </div>
                                )}

                                {/* Sizes (for shirts) */}
                                {hasSizes && (
                                  <div>
                                    <p className="text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wide">Available Sizes</p>
                                    <div className="flex flex-wrap gap-1.5">
                                      {product.sizes?.map((size, idx) => (
                                        <Badge key={idx} variant="outline" className="text-xs font-semibold px-2.5 py-1">
                                          {size}
                                        </Badge>
                                      ))}
                                    </div>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Categories Tab */}
        <TabsContent value="categories">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold mb-2">Category Management</h1>
              <p className="text-muted-foreground">Manage product categories for your store</p>
            </div>
            <Button onClick={() => setIsCategoryDialogOpen(true)} className="gradient-bg-primary">
              <FolderPlus className="size-4 mr-2" />
              Add Category
            </Button>
          </div>

          <Card className="border-2">
            <CardHeader>
              <CardTitle className="text-2xl">All Categories ({categories.length})</CardTitle>
            </CardHeader>
            <CardContent>
              {categories.length === 0 ? (
                <div className="text-center py-16">
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-muted mb-4">
                    <FolderOpen className="size-8 text-muted-foreground" />
                  </div>
                  <h3 className="text-xl font-semibold mb-2">No Categories Yet</h3>
                  <p className="text-muted-foreground max-w-sm mx-auto mb-6">
                    Create categories to organize your products better.
                  </p>
                  <Button onClick={() => setIsCategoryDialogOpen(true)} className="gradient-bg-primary">
                    <FolderPlus className="size-4 mr-2" />
                    Add Your First Category
                  </Button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {categories.map(category => (
                  <Card key={category.value} className="border-2">
                    <CardContent className="p-4 flex items-center justify-between">
                      <div>
                        <h4 className="capitalize">{category.label}</h4>
                        <p className="text-sm text-muted-foreground">{category.value}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {products.filter(p => p.category === category.value).length} products
                        </p>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => {
                          if (products.some(p => p.category === category.value)) {
                            toast.error('Cannot delete category with existing products');
                            return;
                          }
                          onDeleteCategory(category.value);
                          toast.success('Category deleted');
                        }}
                        className="hover:bg-destructive/10 hover:text-destructive"
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Add/Edit Product Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingProduct ? 'Edit Product' : 'Add New Product'}</DialogTitle>
            <DialogDescription>
              {editingProduct ? 'Update product details and pricing' : 'Enter product details to add to catalog'}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label className="text-foreground">Product Name</Label>
                <Input
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label className="text-foreground">Category</Label>
                <Select
                  value={formData.category}
                  onValueChange={(value: ProductCategory) => setFormData({ ...formData, category: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map(cat => (
                      <SelectItem key={cat.value} value={cat.value} className="capitalize">
                        {cat.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-foreground">Price (₱)</Label>
                <Input
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.price || ''}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value === '' ? 0 : parseFloat(e.target.value) })}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label className="text-foreground">Description</Label>
                <Textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="product-image" className="text-foreground">
                  Product photo
                </Label>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <Input
                    id="product-image"
                    ref={imageFileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageFile}
                    className="cursor-pointer border-border bg-input-background text-sm file:mr-3 file:cursor-pointer"
                  />
                  {formData.image ? (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="shrink-0"
                      onClick={() => {
                        setFormData((prev) => ({ ...prev, image: '' }));
                        if (imageFileInputRef.current) imageFileInputRef.current.value = '';
                      }}
                    >
                      Remove photo
                    </Button>
                  ) : null}
                </div>
                {formData.image ? (
                  <div className="flex items-center gap-3 rounded-lg border border-border bg-muted/30 p-3">
                    <img
                      src={formData.image}
                      alt="Preview"
                      className="size-20 rounded-md border object-cover"
                    />
                    <p className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Upload className="size-3.5 shrink-0" />
                      This image is stored with the product (shown in your catalog).
                    </p>
                  </div>
                ) : (
                  <p className="text-xs text-muted-foreground">PNG, JPG, or WebP up to 5MB.</p>
                )}
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="inStock"
                  checked={formData.inStock}
                  onChange={(e) => setFormData({ ...formData, inStock: e.target.checked })}
                  className="rounded"
                />
                <Label htmlFor="inStock" className="text-foreground">In Stock</Label>
              </div>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" className="gradient-bg-primary">
                {editingProduct ? 'Update' : 'Add'} Product
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Add Category Dialog */}
      <Dialog open={isCategoryDialogOpen} onOpenChange={setIsCategoryDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New Category</DialogTitle>
            <DialogDescription>
              Create a new product category for your store
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAddCategory}>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Category Name</Label>
                <Input
                  value={newCategoryLabel}
                  onChange={(e) => setNewCategoryLabel(e.target.value)}
                  placeholder="e.g., T-Shirts"
                  required
                />
                <p className="text-xs text-muted-foreground">Display name for the category</p>
              </div>

              <div className="space-y-2">
                <Label>Category Value (ID)</Label>
                <Input
                  value={newCategoryValue}
                  onChange={(e) => setNewCategoryValue(e.target.value)}
                  placeholder="e.g., t-shirts or shirts"
                  required
                />
                <p className="text-xs text-muted-foreground">Internal identifier (use lowercase with dashes)</p>
              </div>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsCategoryDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" className="gradient-bg-primary">
                Add Category
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
