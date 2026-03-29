import { useState, useEffect } from "react";
import { Link, useParams, useNavigate } from "react-router";
import { ArrowLeft, Store, Loader2, AlertCircle } from "lucide-react";
import { FoodCard } from "../components/FoodCard";
import { useCart } from "../context/CartContext";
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

interface MenuItem {
  _id: string;
  name: string;
  price: number;
  category: string;
  image?: string;
  imageUrl?: string;
  isAvailable: boolean;
  isDeleted?: boolean;
}

interface Stall {
  _id: string;
  name: string;
  image?: string;
  imageUrl?: string;
  canteenId?: string;
}

export function StallMenuPage() {
  const { id } = useParams<{ id: string }>();
  const [stall, setStall] = useState<Stall | null>(null);
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const { currentStallId, currentCanteenId } = useCart();
  const navigate = useNavigate();

  const hasConflict = !!(currentStallId && currentStallId !== id);

  useEffect(() => {
    const fetchMenu = async () => {
      try {
        // API returns { stall, menu } — there is no GET /stalls/:id
        const menuRes = await api.get(`/stalls/${id}/menu`);
        const payload = menuRes.data;
        const stallData = payload?.stall ?? null;
        const rawMenu: MenuItem[] = Array.isArray(payload?.menu)
          ? payload.menu
          : Array.isArray(payload)
            ? payload
            : [];
        setStall(stallData);
        setMenu(rawMenu.filter((item) => !item.isDeleted));
      } catch {
        setStall(null);
        setMenu([]);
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
        to={`/canteens/${stall?.canteenId || currentCanteenId || "1"}/stalls`}
        className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors mb-4"
      >
        <ArrowLeft className="w-4 h-4" />
        <span className="text-sm">Back to Stalls</span>
      </Link>

      {stall && (
        <div className="mb-6">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-secondary to-muted flex items-center justify-center overflow-hidden">
              {(stall.imageUrl || stall.image) ? (
                <ImageWithFallback
                  src={stall.imageUrl || stall.image}
                  alt={stall.name}
                  className="w-full h-full object-cover"
                />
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

      {menu.length === 0 ? (
        <div className="text-center py-12">
          <Store className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-50" />
          <p className="text-muted-foreground">No menu items available</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {menu.map((item) => (
            <FoodCard
              key={item._id}
              item={{
                ...item,
                id: item._id,
                image: item.image ?? item.imageUrl,
              }}
              disabled={hasConflict}
              stallId={id!}
              canteenId={
                stall?.canteenId ? String(stall.canteenId) : currentCanteenId || ""
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}
