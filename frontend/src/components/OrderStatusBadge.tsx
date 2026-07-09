import { OrderStatus } from '../lib/types';
import { Badge } from './ui/badge';

interface OrderStatusBadgeProps {
  status: OrderStatus;
}

export function OrderStatusBadge({ status }: OrderStatusBadgeProps) {
  const variants = {
    pending: { variant: 'secondary' as const, label: 'Pending', className: '' },
    quoted: { variant: 'outline' as const, label: 'Quoted', className: 'border-blue-400 text-blue-600 bg-blue-50' },
    confirmed: { variant: 'default' as const, label: 'Confirmed', className: 'bg-emerald-600 text-white' },
    'in-progress': { variant: 'default' as const, label: 'In Production', className: 'bg-amber-500 text-white' },
    ready: { variant: 'default' as const, label: 'Ready', className: 'bg-violet-600 text-white' },
    completed: { variant: 'default' as const, label: 'Delivered', className: 'bg-accent text-accent-foreground' },
    canceled: { variant: 'destructive' as const, label: 'Canceled', className: '' },
  };

  const config = variants[status];

  return (
    <Badge variant={config.variant} className={config.className}>
      {config.label}
    </Badge>
  );
}
