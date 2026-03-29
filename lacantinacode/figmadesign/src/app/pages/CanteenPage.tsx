import { useState, useEffect } from "react";
import { Link, useParams } from "react-router";
import { ArrowLeft, Store, Loader2, ShoppingBag } from "lucide-react";
import { ImageWithFallback } from "../components/figma/ImageWithFallback";

interface Stall {
  id: string;
  name: string;
  image?: string;
  category?: string;
}

export function CanteenPage() {
  const { id } = useParams<{ id: string }>();
  const [stalls, setStalls] = useState<Stall[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStalls = async () => {
      try {
        await new Promise((resolve) => setTimeout(resolve, 600));
        const mockStalls: Stall[] = [
          { id: "1", name: "Rajesh's Dosa Corner", category: "South Indian" },
          { id: "2", name: "Biryani House", category: "Rice & Biryani" },
          { id: "3", name: "Chai & Snacks", category: "Beverages" },
          { id: "4", name: "Fresh Juice Bar", category: "Drinks" },
          { id: "5", name: "North Indian Thali", category: "Thali" },
          { id: "6", name: "Chinese Wok", category: "Chinese" },
        ];
        setStalls(mockStalls);
      } finally {
        setLoading(false);
      }
    };

    fetchStalls();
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
        to="/"
        className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors mb-4"
      >
        <ArrowLeft className="w-4 h-4" />
        <span className="text-sm">Back to Canteens</span>
      </Link>

      <div className="mb-6">
        <h1 className="text-3xl mb-2">Select a Stall</h1>
        <p className="text-muted-foreground">Browse food stalls in this canteen</p>
      </div>

      {stalls.length === 0 ? (
        <div className="text-center py-12">
          <ShoppingBag className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-50" />
          <p className="text-muted-foreground">No stalls are currently active in this canteen</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {stalls.map((stall) => (
            <Link
              key={stall.id}
              to={`/stalls/${stall.id}/menu`}
              className="group bg-card border border-border rounded-2xl overflow-hidden hover:shadow-lg transition-all hover:scale-[1.02]"
            >
              <div className="aspect-[16/10] bg-gradient-to-br from-secondary to-muted flex items-center justify-center">
                {stall.image ? (
                  <ImageWithFallback
                    src={stall.image}
                    alt={stall.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Store className="w-12 h-12 text-muted-foreground/40" />
                )}
              </div>
              <div className="p-4">
                <h3 className="text-lg mb-1 group-hover:text-primary transition-colors">
                  {stall.name}
                </h3>
                {stall.category && (
                  <p className="text-sm text-muted-foreground">{stall.category}</p>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
