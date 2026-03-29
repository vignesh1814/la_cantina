import { useState, useEffect } from "react";
import { Link } from "react-router";
import { Store, Loader2 } from "lucide-react";
import { ImageWithFallback } from "../components/figma/ImageWithFallback";
import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
});
api.interceptors.request.use((c) => {
  const token = localStorage.getItem("token");
  if (token) c.headers.Authorization = `Bearer ${token}`;
  return c;
});

interface Canteen {
  _id: string;
  name: string;
  image?: string;
  imageUrl?: string;
  description?: string;
}

export function DashboardPage() {
  const [canteens, setCanteens] = useState<Canteen[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCanteens = async () => {
      try {
        const res = await api.get("/canteens");
        setCanteens(res.data);
      } catch {
        // API unreachable — show empty state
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

      {canteens.length === 0 ? (
        <div className="text-center py-12">
          <Store className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-50" />
          <p className="text-muted-foreground">No canteens available yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {canteens.map((canteen) => (
            <Link
              key={canteen._id}
              to={`/canteens/${canteen._id}/stalls`}
              className="group bg-card border border-border rounded-2xl overflow-hidden hover:shadow-lg transition-all hover:scale-[1.02]"
            >
              <div className="aspect-[16/10] bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center">
                {(canteen.imageUrl || canteen.image) ? (
                  <ImageWithFallback
                    src={canteen.imageUrl || canteen.image}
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
      )}
    </div>
  );
}
