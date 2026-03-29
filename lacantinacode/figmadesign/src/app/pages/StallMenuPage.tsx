import { useState, useEffect } from "react";
import { Link, useParams, useNavigate } from "react-router";
import { ArrowLeft, Store, Loader2, AlertCircle } from "lucide-react";
import { FoodCard } from "../components/FoodCard";
import { useCart } from "../context/CartContext";
import { ImageWithFallback } from "../components/figma/ImageWithFallback";

interface MenuItem {
  id: string;
  name: string;
  price: number;
  category: string;
  image?: string;
  isAvailable: boolean;
}

interface Stall {
  id: string;
  name: string;
  image?: string;
}

export function StallMenuPage() {
  const { id } = useParams<{ id: string }>();
  const [stall, setStall] = useState<Stall | null>(null);
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const { currentStallId, currentCanteenId } = useCart();
  const navigate = useNavigate();

  const hasConflict = currentStallId && currentStallId !== id;

  useEffect(() => {
    const fetchMenu = async () => {
      try {
        await new Promise((resolve) => setTimeout(resolve, 600));
        const mockStall: Stall = { id: id!, name: "Rajesh's Dosa Corner" };
        const mockMenu: MenuItem[] = [
          { id: "1", name: "Masala Dosa", price: 60, category: "Main Course", isAvailable: true },
          { id: "2", name: "Plain Dosa", price: 45, category: "Main Course", isAvailable: true },
          { id: "3", name: "Idli Sambar", price: 40, category: "Main Course", isAvailable: true },
          { id: "4", name: "Vada", price: 30, category: "Snacks", isAvailable: false },
          { id: "5", name: "Filter Coffee", price: 25, category: "Beverages", isAvailable: true },
          { id: "6", name: "Rava Dosa", price: 65, category: "Main Course", isAvailable: true },
        ];
        setStall(mockStall);
        setMenu(mockMenu);
      } finally {
        setLoading(false);
      }
    };

    fetchMenu();
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-6 max-w-6xl">
      <Link
        to={`/canteens/${currentCanteenId || "1"}/stalls`}
        className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors mb-4"
      >
        <ArrowLeft className="w-4 h-4" />
        <span className="text-sm">Back to Stalls</span>
      </Link>

      {stall && (
        <div className="mb-6">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-secondary to-muted flex items-center justify-center overflow-hidden">
              {stall.image ? (
                <ImageWithFallback src={stall.image} alt={stall.name} className="w-full h-full object-cover" />
              ) : (
                <Store className="w-8 h-8 text-muted-foreground" />
              )}
            </div>
            <div>
              <h1 className="text-3xl">{stall.name}</h1>
              <p className="text-muted-foreground text-sm">Browse our menu</p>
            </div>
          </div>
        </div>
      )}

      {hasConflict && (
        <div className="mb-4 p-4 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="text-sm text-amber-900 mb-2">
              Your cart contains items from a different stall. You can only order from one stall at a time.
            </p>
            <button
              onClick={() => navigate("/cart")}
              className="text-sm bg-amber-600 text-white px-4 py-2 rounded-lg hover:bg-amber-700 transition-colors"
            >
              View Cart
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {menu.map((item) => (
          <FoodCard key={item.id} item={item} disabled={hasConflict} stallId={id!} canteenId={currentCanteenId || "1"} />
        ))}
      </div>
    </div>
  );
}
