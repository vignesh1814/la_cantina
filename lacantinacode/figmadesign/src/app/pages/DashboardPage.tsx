import { useState, useEffect } from "react";
import { Link } from "react-router";
import { Store, Loader2 } from "lucide-react";
import { ImageWithFallback } from "../components/figma/ImageWithFallback";

interface Canteen {
  id: string;
  name: string;
  image?: string;
  description?: string;
}

export function DashboardPage() {
  const [canteens, setCanteens] = useState<Canteen[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCanteens = async () => {
      try {
        // Mock data - replace with actual API call
        await new Promise((resolve) => setTimeout(resolve, 800));
        const mockCanteens: Canteen[] = [
          { id: "1", name: "North Canteen", description: "Popular breakfast & lunch spot" },
          { id: "2", name: "South Canteen", description: "Authentic Indian cuisine" },
          { id: "3", name: "West Canteen", description: "Quick bites & beverages" },
          { id: "4", name: "Central Food Court", description: "Multi-cuisine dining" },
        ];
        setCanteens(mockCanteens);
      } finally {
        setLoading(false);
      }
    };

    fetchCanteens();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-6 max-w-6xl">
      <div className="mb-6">
        <h1 className="text-3xl mb-2">Choose Your Canteen</h1>
        <p className="text-muted-foreground">Select a canteen to explore stalls and menus</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {canteens.map((canteen) => (
          <Link
            key={canteen.id}
            to={`/canteens/${canteen.id}/stalls`}
            className="group bg-card border border-border rounded-2xl overflow-hidden hover:shadow-lg transition-all hover:scale-[1.02]"
          >
            <div className="aspect-[16/10] bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center">
              {canteen.image ? (
                <ImageWithFallback
                  src={canteen.image}
                  alt={canteen.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <Store className="w-16 h-16 text-primary/40" />
              )}
            </div>
            <div className="p-4">
              <h3 className="text-xl mb-1 group-hover:text-primary transition-colors">
                {canteen.name}
              </h3>
              {canteen.description && (
                <p className="text-sm text-muted-foreground">{canteen.description}</p>
              )}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
