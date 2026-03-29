import { useState } from "react";
import { useNavigate } from "react-router";
import { ShoppingCart, Trash2, AlertCircle } from "lucide-react";
import { useCart } from "../context/CartContext";
import { CartItem } from "../components/CartItem";

export function CartPage() {
  const { items, totalPrice, clearCart } = useCart();
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const hasUnavailableItems = items.some((item) => !item.isAvailable || item.isDeleted);

  const handleCheckout = async () => {
    if (hasUnavailableItems) return;

    setLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 1000));

    const orderId = `ORD${Date.now()}`;
    clearCart();
    navigate(`/orders/${orderId}`);
  };

  if (items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-12 max-w-2xl">
        <div className="text-center space-y-4">
          <div className="w-24 h-24 bg-secondary rounded-full flex items-center justify-center mx-auto">
            <ShoppingCart className="w-12 h-12 text-muted-foreground" />
          </div>
          <h1 className="text-2xl">Your cart is empty</h1>
          <p className="text-muted-foreground">Add items from your favorite stalls to get started!</p>
          <button
            onClick={() => navigate("/")}
            className="px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-accent transition-colors"
          >
            Browse Canteens
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-6 max-w-2xl">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center">
            <ShoppingCart className="w-6 h-6 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-2xl">Your Cart</h1>
            <p className="text-sm text-muted-foreground">{items.length} items</p>
          </div>
        </div>
        <button
          onClick={() => clearCart()}
          className="text-sm text-destructive hover:text-destructive/80 flex items-center gap-2"
        >
          <Trash2 className="w-4 h-4" />
          <span className="hidden sm:inline">Clear</span>
        </button>
      </div>

      {hasUnavailableItems && (
        <div className="mb-4 p-4 bg-destructive/10 border border-destructive/20 rounded-xl flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-destructive flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm text-destructive mb-1">Some items are unavailable</p>
            <p className="text-xs text-destructive/80">Please remove unavailable items before checkout</p>
          </div>
        </div>
      )}

      <div className="space-y-3 mb-6">
        {items.map((item) => (
          <CartItem key={item.id} item={item} />
        ))}
      </div>

      <div className="bg-card border border-border rounded-2xl p-6 space-y-4 sticky bottom-4">
        <div className="space-y-2">
          <div className="flex justify-between text-muted-foreground">
            <span>Subtotal</span>
            <span>₹{totalPrice.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-muted-foreground">
            <span>Taxes & Fees</span>
            <span>₹{(totalPrice * 0.05).toFixed(2)}</span>
          </div>
          <div className="h-px bg-border my-2" />
          <div className="flex justify-between text-xl">
            <span>Total</span>
            <span className="text-primary">₹{(totalPrice * 1.05).toFixed(2)}</span>
          </div>
        </div>

        <button
          onClick={handleCheckout}
          disabled={loading || hasUnavailableItems}
          className="w-full py-3 bg-primary text-primary-foreground rounded-lg hover:bg-accent transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? "Processing..." : "Place Order"}
        </button>
      </div>
    </div>
  );
}
