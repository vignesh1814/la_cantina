import { useState, useEffect } from "react";
import { Loader2, ShoppingBag, Activity } from "lucide-react";
import { OrderCard } from "../components/OrderCard";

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

  useEffect(() => {
    const fetchOrders = async () => {
      await new Promise((resolve) => setTimeout(resolve, 600));
      const mockOrders: Order[] = [
        {
          id: "ORD001",
          studentName: "Rahul Kumar",
          items: [
            { name: "Masala Dosa", quantity: 2 },
            { name: "Filter Coffee", quantity: 1 },
          ],
          totalPrice: 145,
          status: "placed",
        },
        {
          id: "ORD002",
          studentName: "Priya Sharma",
          items: [{ name: "Idli Sambar", quantity: 3 }],
          totalPrice: 120,
          status: "preparing",
          estimatedMins: 8,
        },
      ];
      setOrders(mockOrders);
      setLoading(false);
    };

    fetchOrders();

    const interval = setInterval(fetchOrders, 10000);
    return () => clearInterval(interval);
  }, []);

  const handleStatusUpdate = async (orderId: string, newStatus: string) => {
    setOrders((prev) =>
      prev.map((order) =>
        order.id === orderId ? { ...order, status: newStatus } : order
      )
    );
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
