import { useState, useEffect, useCallback } from "react";
import { Loader2, ShoppingBag, Activity } from "lucide-react";
import { OrderCard } from "../components/OrderCard";
import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
});
api.interceptors.request.use((c) => {
  const token = localStorage.getItem("token");
  if (token) c.headers.Authorization = `Bearer ${token}`;
  return c;
});

interface Order {
  id: string;
  studentName: string;
  items: { name: string; quantity: number }[];
  totalPrice: number;
  status: string;
  estimatedMins?: number;
}

export function OwnerDashboard() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchOrders = useCallback(async () => {
    try {
      const res = await api.get("/orders/stall");
      // Normalize API response to component shape
      const normalized = res.data.map((o: any) => ({
        id: o._id,
        studentName: o.user?.name || "Customer",
        items: (o.items || []).map((i: any) => ({
          name: i.menuItem?.name || i.name || "Item",
          quantity: i.quantity,
        })),
        totalPrice: o.totalPrice || o.total || 0,
        status: o.status,
        estimatedMins: o.estimatedMins,
      }));
      setOrders(normalized);
    } catch {
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
    const interval = setInterval(fetchOrders, 10000); // Poll every 10s
    return () => clearInterval(interval);
  }, [fetchOrders]);

  const handleStatusUpdate = async (orderId: string, newStatus: string) => {
    try {
      await api.put(`/orders/${orderId}/status`, { status: newStatus });
      setOrders((prev) =>
        prev.map((order) =>
          order.id === orderId ? { ...order, status: newStatus } : order
        )
      );
    } catch {
      alert("Failed to update order status");
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-6 max-w-4xl">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center">
            <ShoppingBag className="w-6 h-6 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-2xl">Stall Dashboard</h1>
            <p className="text-sm text-muted-foreground">Manage incoming orders</p>
          </div>
        </div>
        <div className="flex items-center gap-2 px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full">
          <Activity className="w-4 h-4 animate-pulse" />
          <span className="text-sm">Live</span>
        </div>
      </div>

      {orders.length === 0 ? (
        <div className="text-center py-12">
          <ShoppingBag className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-50" />
          <p className="text-muted-foreground">No active orders right now</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {orders.map((order) => (
            <OrderCard
              key={order.id}
              order={order}
              isAdmin={false}
              onStatusUpdate={handleStatusUpdate}
            />
          ))}
        </div>
      )}
    </div>
  );
}
