import { Plus, Minus, X, AlertCircle } from "lucide-react";
import { useCart } from "../context/CartContext";

interface CartItemProps {
  item: {
    id: string;
    name: string;
    price: number;
    quantity: number;
    isAvailable: boolean;
    isDeleted: boolean;
  };
}

export function CartItem({ item }: CartItemProps) {
  const { updateQuantity, removeFromCart } = useCart();

  const subtotal = item.price * item.quantity;
  const isProblematic = !item.isAvailable || item.isDeleted;

  return (
    <div
      className={`bg-card border rounded-xl p-4 transition-all ${
        item.isDeleted
          ? "bg-destructive/10 border-destructive/20"
          : isProblematic
          ? "bg-amber-50 border-amber-200"
          : "border-border"
      }`}
    >
      <div className="flex gap-4">
        <div className="flex-1">
          <div className="flex items-start justify-between gap-2 mb-2">
            <div className="flex-1">
              <h3 className="text-base mb-1">{item.name}</h3>
              {item.isDeleted && (
                <div className="inline-flex items-center gap-1 text-xs text-destructive">
                  <AlertCircle className="w-3 h-3" />
                  <span>Item removed from menu</span>
                </div>
              )}
              {!item.isDeleted && !item.isAvailable && (
                <div className="inline-flex items-center gap-1 text-xs text-amber-700">
                  <AlertCircle className="w-3 h-3" />
                  <span>Currently unavailable</span>
                </div>
              )}
            </div>
            <button
              onClick={() => removeFromCart(item.id)}
              className="text-muted-foreground hover:text-destructive transition-colors p-1"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <button
                onClick={() => updateQuantity(item.id, item.quantity - 1)}
                className="w-7 h-7 flex items-center justify-center bg-secondary hover:bg-muted rounded transition-colors"
              >
                <Minus className="w-3 h-3" />
              </button>
              <span className="w-8 text-center text-sm">{item.quantity}</span>
              <button
                onClick={() => updateQuantity(item.id, item.quantity + 1)}
                className="w-7 h-7 flex items-center justify-center bg-secondary hover:bg-muted rounded transition-colors"
              >
                <Plus className="w-3 h-3" />
              </button>
            </div>

            <div className="text-right">
              <p className="text-sm text-muted-foreground">₹{item.price} × {item.quantity}</p>
              <p className="text-base text-primary">₹{subtotal.toFixed(2)}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
