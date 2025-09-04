import { useCart } from "@/hooks/use-cart";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ShoppingCart, Plus, Minus, X } from "lucide-react";

interface CartModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCheckout: () => void;
}

export default function CartModal({ isOpen, onClose, onCheckout }: CartModalProps) {
  const { cart, updateQuantity, removeFromCart, getTotalAmount } = useCart();

  const handleCheckout = () => {
    if (cart.length > 0) {
      onCheckout();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md" data-testid="modal-cart">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            Your Order
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              data-testid="button-close-cart"
            >
              <X className="h-4 w-4" />
            </Button>
          </DialogTitle>
        </DialogHeader>
        
        <div className="max-h-96 overflow-y-auto">
          {cart.length === 0 ? (
            <div className="text-center text-muted-foreground py-8" data-testid="empty-cart">
              <ShoppingCart className="mx-auto h-12 w-12 mb-4" />
              <p>Your cart is empty</p>
            </div>
          ) : (
            <div className="space-y-4">
              {cart.map((item) => (
                <div key={item.id} className="flex justify-between items-center py-3 border-b border-border" data-testid={`cart-item-${item.id}`}>
                  <div className="flex-1">
                    <h4 className="font-medium text-foreground" data-testid={`text-cart-item-name-${item.id}`}>
                      {item.name}
                    </h4>
                    <p className="text-sm text-muted-foreground" data-testid={`text-cart-item-price-${item.id}`}>
                      ₹{item.price} each
                    </p>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="flex items-center space-x-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        data-testid={`button-decrease-${item.id}`}
                      >
                        <Minus className="h-3 w-3" />
                      </Button>
                      <span className="w-8 text-center font-medium" data-testid={`text-quantity-${item.id}`}>
                        {item.quantity}
                      </span>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        data-testid={`button-increase-${item.id}`}
                      >
                        <Plus className="h-3 w-3" />
                      </Button>
                    </div>
                    <span className="font-semibold text-primary w-16 text-right" data-testid={`text-item-total-${item.id}`}>
                      ₹{(item.price * item.quantity).toFixed(0)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {cart.length > 0 && (
          <div className="border-t border-border pt-4">
            <div className="flex justify-between items-center mb-4">
              <span className="text-lg font-semibold text-foreground">Total:</span>
              <span className="text-lg font-bold text-primary" data-testid="text-cart-total">
                ₹{getTotalAmount().toFixed(0)}
              </span>
            </div>
            <Button
              onClick={handleCheckout}
              className="w-full"
              data-testid="button-checkout"
            >
              Proceed to Checkout
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
