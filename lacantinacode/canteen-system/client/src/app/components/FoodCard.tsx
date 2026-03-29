import { useState } from "react";
import { Plus, Minus, ShoppingCart } from "lucide-react";
import { useCart } from "../context/CartContext";
import { ImageWithFallback } from "./figma/ImageWithFallback";

interface FoodCardProps {
  item: {
    id: string;
    name: string;
    price: number;
    category: string;
    image?: string;
    imageUrl?: string;
    isAvailable: boolean;
  };
  disabled: boolean;
  stallId: string;
  canteenId: string;
}

export function FoodCard({ item, disabled, stallId, canteenId }: FoodCardProps) {
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const { addToCart } = useCart();
  const imgSrc = item.image ?? item.imageUrl;

  const handleAddToCart = async () => {
    setAdding(true);
    await new Promise((resolve) => setTimeout(resolve, 300));
    addToCart(
      {
        id: item.id,
        name: item.name,
        price: item.price,
        image: imgSrc,
        stallId,
        canteenId,
        isAvailable: item.isAvailable,
        isDeleted: false,
      },
      quantity
    );
    setAdding(false);
    setQuantity(1);
  };

  const isDisabled = disabled || !item.isAvailable;

  return (
    <div
      className={`bg-card border border-border rounded-2xl overflow-hidden transition-all ${
        isDisabled ? "opacity-60 grayscale" : "hover:shadow-lg"
      }`}
    >
      <div className="aspect-[4/3] bg-gradient-to-br from-secondary to-muted flex items-center justify-center overflow-hidden relative">
        {imgSrc ? (
          <ImageWithFallback src={imgSrc} alt={item.name} className="w-full h-full object-cover" />
        ) : (
          <ShoppingCart className="w-12 h-12 text-muted-foreground/40" />
        )}
        {!item.isAvailable && (
          <div className="absolute top-2 right-2 px-2 py-1 bg-destructive text-destructive-foreground text-xs rounded-full">
            Out of Stock
          </div>
        )}
      </div>

      <div className="p-4 space-y-3">
        <div>
          <h3 className="text-lg mb-1">{item.name}</h3>
          <p className="text-xs text-muted-foreground mb-2">{item.category}</p>
          <p className="text-xl text-primary">₹{item.price}</p>
        </div>

        {item.isAvailable && !disabled && (
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-2 bg-secondary rounded-lg p-1">
              <button
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="w-8 h-8 flex items-center justify-center hover:bg-muted rounded transition-colors"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="w-8 text-center">{quantity}</span>
              <button
                onClick={() => setQuantity(quantity + 1)}
                className="w-8 h-8 flex items-center justify-center hover:bg-muted rounded transition-colors"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
            <button
              onClick={handleAddToCart}
              disabled={adding}
              className="flex-1 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-accent transition-colors disabled:opacity-50"
            >
              {adding ? "Adding..." : "Add"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
