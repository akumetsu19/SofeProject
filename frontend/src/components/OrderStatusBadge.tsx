import { OrderStatus } from '../lib/types';
import { Badge } from './ui/badge';

interface OrderStatusBadgeProps {
  status: OrderStatus;
}

export function OrderStatusBadge({ status }: OrderStatusBadgeProps) {
  const variants = {
    pending: { variant: 'secondary' as const, label: 'Pending' },
    'in-progress': { variant: 'default' as const, label: 'In Progress' },
    completed: { variant: 'default' as const, label: 'Completed', className: 'bg-accent text-accent-foreground' },
    canceled: { variant: 'destructive' as const, label: 'Canceled' },
  };

  const config = variants[status];

  return (
    <Badge variant={config.variant} className={config.className}>
      {config.label}
    </Badge>
  );
}
