import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { OrderWithDetails } from "@shared/schema";

interface OrderCardProps {
  order: OrderWithDetails;
  onStatusUpdate: (orderId: string, status: string) => void;
  isUpdating: boolean;
}

export default function OrderCard({ order, onStatusUpdate, isUpdating }: OrderCardProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-secondary text-secondary-foreground";
      case "preparing":
        return "bg-primary/10 text-primary";
      case "ready":
        return "bg-accent/10 text-accent";
      case "delivered":
        return "bg-accent text-accent-foreground";
      case "cancelled":
        return "bg-destructive/10 text-destructive";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  const getNextActions = (currentStatus: string) => {
    switch (currentStatus) {
      case "pending":
        return [{ label: "Start Preparing", status: "preparing" }];
      case "preparing":
        return [{ label: "Mark Ready", status: "ready" }];
      case "ready":
        return [{ label: "Mark Delivered", status: "delivered" }];
      default:
        return [];
    }
  };

  const formatTime = (date: Date) => {
    return new Date(date).toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  };

  const nextActions = getNextActions(order.status);

  return (
    <div className="border border-border rounded-lg p-4 bg-background" data-testid={`order-card-${order.id}`}>
      <div className="flex justify-between items-start mb-3">
        <div>
          <h4 className="font-semibold text-foreground" data-testid={`text-order-id-${order.id}`}>
            Order #{order.id.slice(-6)}
          </h4>
          <p className="text-muted-foreground text-sm" data-testid={`text-customer-name-${order.id}`}>
            {order.customer.name}
          </p>
          <p className="text-muted-foreground text-sm" data-testid={`text-customer-phone-${order.id}`}>
            {order.customer.phone}
          </p>
        </div>
        <div className="text-right">
          <Badge className={getStatusColor(order.status)} data-testid={`badge-status-${order.id}`}>
            {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
          </Badge>
          <p className="text-muted-foreground text-sm mt-1" data-testid={`text-order-time-${order.id}`}>
            {formatTime(order.createdAt)}
          </p>
        </div>
      </div>

      <div className="border-t border-border pt-3">
        <h5 className="font-medium text-foreground mb-2">Items:</h5>
        <div className="space-y-1">
          {order.orderItems.map((item) => (
            <div key={item.id} className="flex justify-between text-sm" data-testid={`order-item-${item.id}`}>
              <span data-testid={`text-order-item-name-${item.id}`}>
                {item.menuItem.name} x{item.quantity}
              </span>
              <span data-testid={`text-order-item-price-${item.id}`}>
                ₹{(parseFloat(item.price) * item.quantity).toFixed(0)}
              </span>
            </div>
          ))}
        </div>
        <div className="flex justify-between font-semibold text-foreground mt-2 pt-2 border-t border-border">
          <span>Total:</span>
          <span data-testid={`text-order-total-${order.id}`}>
            ₹{parseFloat(order.totalAmount).toFixed(0)}
          </span>
        </div>
      </div>

      {order.specialInstructions && (
        <div className="mt-3 p-2 bg-muted rounded text-sm">
          <strong>Special Instructions:</strong> {order.specialInstructions}
        </div>
      )}

      {nextActions.length > 0 && (
        <div className="flex space-x-2 mt-4">
          {nextActions.map((action) => (
            <Button
              key={action.status}
              onClick={() => onStatusUpdate(order.id, action.status)}
              disabled={isUpdating}
              className={
                action.status === "delivered"
                  ? "bg-accent text-accent-foreground hover:bg-accent/90"
                  : "bg-primary text-primary-foreground hover:bg-primary/90"
              }
              data-testid={`button-${action.status}-${order.id}`}
            >
              {isUpdating ? "Updating..." : action.label}
            </Button>
          ))}
        </div>
      )}
    </div>
  );
}
