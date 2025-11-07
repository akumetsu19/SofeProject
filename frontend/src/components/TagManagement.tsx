import { useState } from 'react';
import { Tag } from '../lib/types';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Badge } from './ui/badge';
import { Plus, Trash2, Tag as TagIcon } from 'lucide-react';
import { toast } from 'sonner@2.0.3';

interface TagManagementProps {
  tags: Tag[];
  brands: string[];
  onAddTag: (tag: Tag) => void;
  onDeleteTag: (tagId: string) => void;
  onAddBrand: (brand: string) => void;
  onDeleteBrand: (brand: string) => void;
}

export function TagManagement({ 
  tags, 
  brands, 
  onAddTag, 
  onDeleteTag, 
  onAddBrand, 
  onDeleteBrand 
}: TagManagementProps) {
  const [newTagName, setNewTagName] = useState('');
  const [newBrandName, setNewBrandName] = useState('');

  const handleAddTag = () => {
    if (!newTagName.trim()) {
      toast.error('Please enter a tag name');
      return;
    }

    const exists = tags.some(t => t.name.toLowerCase() === newTagName.toLowerCase());
    if (exists) {
      toast.error('Tag already exists');
      return;
    }

    const newTag: Tag = {
      id: `tag-${Date.now()}`,
      name: newTagName.toLowerCase().trim(),
    };

    onAddTag(newTag);
    setNewTagName('');
    toast.success('Tag added successfully');
  };

  const handleAddBrand = () => {
    if (!newBrandName.trim()) {
      toast.error('Please enter a brand name');
      return;
    }

    const exists = brands.some(b => b.toLowerCase() === newBrandName.toLowerCase());
    if (exists) {
      toast.error('Brand already exists');
      return;
    }

    onAddBrand(newBrandName.trim());
    setNewBrandName('');
    toast.success('Brand added successfully');
  };

  return (
    <div className="container mx-auto p-6 max-w-6xl">
      <div className="mb-8">
        <h1 className="mb-2 text-foreground">Tag & Brand Management</h1>
        <p className="text-muted-foreground">
          Manage product tags and brands for filtering
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Tags Management */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TagIcon className="size-5" />
              Product Tags
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Add New Tag */}
            <div className="space-y-2">
              <Label>Add New Tag</Label>
              <div className="flex gap-2">
                <Input
                  placeholder="Enter tag name (e.g., handmade, gift)"
                  value={newTagName}
                  onChange={(e) => setNewTagName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      handleAddTag();
                    }
                  }}
                  className="flex-1"
                />
                <Button onClick={handleAddTag} className="gradient-bg-primary">
                  <Plus className="size-4" />
                </Button>
              </div>
            </div>

            {/* Tag List */}
            <div>
              <Label className="mb-3 block">Current Tags ({tags.length})</Label>
              {tags.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8 bg-muted rounded-lg">
                  No tags yet. Add your first tag above.
                </p>
              ) : (
                <div className="flex flex-wrap gap-2 max-h-96 overflow-y-auto p-2 bg-muted/30 rounded-lg">
                  {tags.map((tag) => (
                    <Badge
                      key={tag.id}
                      variant="secondary"
                      className="flex items-center gap-2 pr-1 capitalize"
                    >
                      {tag.name}
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => {
                          onDeleteTag(tag.id);
                          toast.success('Tag deleted');
                        }}
                        className="size-5 hover:bg-destructive/20 hover:text-destructive rounded-full"
                      >
                        <Trash2 className="size-3" />
                      </Button>
                    </Badge>
                  ))}
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Brands Management */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TagIcon className="size-5" />
              Product Brands
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Add New Brand */}
            <div className="space-y-2">
              <Label>Add New Brand</Label>
              <div className="flex gap-2">
                <Input
                  placeholder="Enter brand name (e.g., CraftyNeth)"
                  value={newBrandName}
                  onChange={(e) => setNewBrandName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      handleAddBrand();
                    }
                  }}
                  className="flex-1"
                />
                <Button onClick={handleAddBrand} className="gradient-bg-primary">
                  <Plus className="size-4" />
                </Button>
              </div>
            </div>

            {/* Brand List */}
            <div>
              <Label className="mb-3 block">Current Brands ({brands.length})</Label>
              {brands.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8 bg-muted rounded-lg">
                  No brands yet. Add your first brand above.
                </p>
              ) : (
                <div className="flex flex-wrap gap-2 max-h-96 overflow-y-auto p-2 bg-muted/30 rounded-lg">
                  {brands.map((brand) => (
                    <Badge
                      key={brand}
                      variant="secondary"
                      className="flex items-center gap-2 pr-1"
                    >
                      {brand}
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => {
                          onDeleteBrand(brand);
                          toast.success('Brand deleted');
                        }}
                        className="size-5 hover:bg-destructive/20 hover:text-destructive rounded-full"
                      >
                        <Trash2 className="size-3" />
                      </Button>
                    </Badge>
                  ))}
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
