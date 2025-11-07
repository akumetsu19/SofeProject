import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { Badge } from './ui/badge';
import { Calendar, Tag, X } from 'lucide-react';
import { Button } from './ui/button';

interface Work {
  id: string;
  title: string;
  category: string;
  image: string;
  description: string;
  date?: string;
  tags?: string[];
  client?: string;
}

interface PreviousWorksModalProps {
  work: Work | null;
  open: boolean;
  onClose: () => void;
}

export function PreviousWorksModal({ work, open, onClose }: PreviousWorksModalProps) {
  if (!work) return null;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto p-0">
        <DialogHeader className="p-6 pb-0">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <DialogTitle className="text-2xl mb-2">{work.title}</DialogTitle>
              <div className="flex items-center gap-3 text-sm text-muted-foreground">
                <Badge variant="secondary" className="capitalize">
                  {work.category}
                </Badge>
                {work.date && (
                  <div className="flex items-center gap-1">
                    <Calendar className="size-3" />
                    <span>{work.date}</span>
                  </div>
                )}
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="rounded-full"
            >
              <X className="size-4" />
            </Button>
          </div>
        </DialogHeader>

        <div className="p-6 pt-4 space-y-6">
          {/* Large Image */}
          <div className="w-full aspect-[16/10] rounded-2xl overflow-hidden bg-muted">
            <ImageWithFallback
              src={work.image}
              alt={work.title}
              className="size-full object-cover"
            />
          </div>

          {/* Description */}
          <div>
            <h3 className="mb-3 text-foreground">Project Details</h3>
            <p className="text-muted-foreground leading-relaxed">
              {work.description}
            </p>
          </div>

          {/* Tags */}
          {work.tags && work.tags.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Tag className="size-4 text-primary" />
                <h4 className="text-foreground">Tags</h4>
              </div>
              <div className="flex flex-wrap gap-2">
                {work.tags.map((tag, index) => (
                  <Badge key={index} variant="outline" className="capitalize">
                    {tag}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* Client Info */}
          {work.client && (
            <div className="p-4 bg-muted/50 rounded-xl">
              <p className="text-sm text-muted-foreground mb-1">Client</p>
              <p className="text-foreground">{work.client}</p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
