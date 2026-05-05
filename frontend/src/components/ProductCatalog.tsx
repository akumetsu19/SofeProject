import { useState, useMemo } from 'react';
import { Product, ProductCategory } from '../lib/types';
import { ProductCard } from './ProductCard';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Search, ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react';

interface ProductCatalogProps {
  products: Product[];
  selectedCategory: ProductCategory | 'all';
  onAddToCart: (product: Product) => void;
  onViewDetails: (product: Product) => void;
  onBack: () => void;
  onRequestCustomQuote?: () => void;
}

const ITEMS_PER_PAGE = 12;

export function ProductCatalog({ products, selectedCategory, onAddToCart, onViewDetails, onBack, onRequestCustomQuote }: ProductCatalogProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('name');
  const [selectedTag, setSelectedTag] = useState<string>('all');
  const [selectedBrand, setSelectedBrand] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState(1);

  // Get all unique tags
  const allTags = useMemo(() => {
    const tags = new Set<string>();
    products.forEach(p => {
      p.tags?.forEach(tag => tags.add(tag));
    });
    return Array.from(tags).sort();
  }, [products]);

  // Get all unique brands
  const allBrands = useMemo(() => {
    const brands = new Set<string>();
    products.forEach(p => {
      if (p.brand) brands.add(p.brand);
    });
    return Array.from(brands).sort();
  }, [products]);

  const filteredProducts = products
    .filter(p => selectedCategory === 'all' || p.category === selectedCategory)
    .filter(p => selectedTag === 'all' || (p.tags && p.tags.includes(selectedTag)))
    .filter(p => selectedBrand === 'all' || p.brand === selectedBrand)
    .filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                  p.description.toLowerCase().includes(searchQuery.toLowerCase()))
    .sort((a, b) => {
      if (sortBy === 'price-low') return a.price - b.price;
      if (sortBy === 'price-high') return b.price - a.price;
      if (sortBy === 'popular') return (b.soldCount || 0) - (a.soldCount || 0);
      return a.name.localeCompare(b.name);
    });

  // Pagination
  const totalPages = Math.ceil(filteredProducts.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const paginatedProducts = filteredProducts.slice(startIndex, endIndex);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-earthy-gradient">
      <div className="container mx-auto px-6 md:px-8 py-10 md:py-12">
        <div className="mb-8">
          <Button 
            variant="ghost" 
            onClick={onBack}
            className="text-primary hover-bg-earthy rounded-full"
          >
            <ArrowLeft className="size-4 mr-2" />
            Back to Home
          </Button>
        </div>

        {/* Search and Sort */}
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-primary" />
            <Input
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-12 bg-card border-2 border-border rounded-full text-foreground focus:border-primary focus:ring-primary"
            />
          </div>
          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="w-full md:w-48 bg-card border-2 border-border rounded-full text-foreground">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent className="bg-card border-2 border-border rounded-2xl">
              <SelectItem value="name">Name</SelectItem>
              <SelectItem value="price-low">Price: Low to High</SelectItem>
              <SelectItem value="price-high">Price: High to Low</SelectItem>
              <SelectItem value="popular">Most Popular</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Filter Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          {allTags.length > 0 && (
            <div>
              <label className="text-sm text-muted-foreground mb-2 block">Filter by Tags</label>
              <Select value={selectedTag} onValueChange={(value: string) => {
                setSelectedTag(value);
                setCurrentPage(1);
              }}>
                <SelectTrigger className="w-full bg-card border-2 border-border rounded-full text-foreground">
                  <SelectValue placeholder="Select tag" />
                </SelectTrigger>
                <SelectContent className="bg-card border-2 border-border rounded-2xl">
                  <SelectItem value="all">All Tags</SelectItem>
                  {allTags.map(tag => (
                    <SelectItem key={tag} value={tag} className="capitalize">{tag}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
          
          {allBrands.length > 0 && (
            <div>
              <label className="text-sm text-muted-foreground mb-2 block">Filter by Brand</label>
              <Select value={selectedBrand} onValueChange={(value: string) => {
                setSelectedBrand(value);
                setCurrentPage(1);
              }}>
                <SelectTrigger className="w-full bg-card border-2 border-border rounded-full text-foreground">
                  <SelectValue placeholder="Select brand" />
                </SelectTrigger>
                <SelectContent className="bg-card border-2 border-border rounded-2xl">
                  <SelectItem value="all">All Brands</SelectItem>
                  {allBrands.map(brand => (
                    <SelectItem key={brand} value={brand}>{brand}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
        </div>

        <div className="mb-10">
          <h2 className="mb-2 text-foreground">
            {selectedCategory === 'all' ? 'All Products' : selectedCategory.charAt(0).toUpperCase() + selectedCategory.slice(1).replace('-', ' ')}
          </h2>
          <p className="text-muted-foreground">
            {filteredProducts.length} handcrafted items available
            {totalPages > 1 && ` (Page ${currentPage} of ${totalPages})`}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 md:gap-8">
          {paginatedProducts.map(product => (
            <ProductCard
              key={product.id}
              product={product}
              onAddToCart={onAddToCart}
              onViewDetails={onViewDetails}
            />
          ))}
        </div>

        {filteredProducts.length === 0 && (
          <div className="text-center py-20 px-6 bg-card rounded-3xl border-2 border-border">
            <p className="text-muted-foreground mb-6">No products found matching your criteria.</p>
            <Button 
              onClick={() => {
                setSearchQuery('');
                setSelectedTag('all');
                setSelectedBrand('all');
                setCurrentPage(1);
              }}
              className="rounded-full gradient-bg-primary text-white"
            >
              Clear Filters
            </Button>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && filteredProducts.length > 0 && (
          <div className="flex justify-center items-center gap-2 mt-12">
            <Button
              variant="outline"
              size="icon"
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className="rounded-full border-2 border-border hover-bg-earthy"
            >
              <ChevronLeft className="size-4" />
            </Button>
            
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
              <Button
                key={page}
                variant={currentPage === page ? 'default' : 'outline'}
                size="icon"
                onClick={() => handlePageChange(page)}
                className={`rounded-full ${
                  currentPage === page
                    ? 'gradient-bg-primary text-white border-0'
                    : 'border-2 border-border hover-bg-earthy'
                }`}
              >
                {page}
              </Button>
            ))}
            
            <Button
              variant="outline"
              size="icon"
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="rounded-full border-2 border-border hover-bg-earthy"
            >
              <ChevronRight className="size-4" />
            </Button>
          </div>
        )}

        {/* Additional Info */}
        {filteredProducts.length > 0 && (
          <div className="mt-16 text-center p-10 bg-card rounded-3xl border-2 border-border">
            <p className="text-muted-foreground mb-6">
              Can't find what you're looking for?
            </p>
            <Button 
              variant="outline" 
              className="rounded-full border-2 border-border hover-bg-earthy text-primary smooth-transition"
              onClick={onRequestCustomQuote}
            >
              Request a Custom Quote
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
