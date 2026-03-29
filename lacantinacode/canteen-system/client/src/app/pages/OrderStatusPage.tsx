import { useEffect, useState, useCallback } from "react";
import { useParams } from "react-router";
import { CheckCircle2, Loader2 } from "lucide-react";
import { StatusTracker } from "../components/StatusTracker";
import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
});
api.interceptors.request.use((c) => {
  const token = localStorage.getItem("token");
  if (token) c.headers.Authorization = `Bearer ${token}`;
  return c;
});

type OrderStatus = "placed" | "preparing" | "ready" | "delivered";

export function OrderStatusPage() {
  const { id } = useParams<{ id: string }>();
  const [status, setStatus] = useState<OrderStatus>("placed");
  const [estimatedMins, setEstimatedMins] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchOrder = useCallback(async () => {
    try {
      const res = await api.get(`/orders/${id}`);
      setStatus(res.data.status as OrderStatus);
      setEstimatedMins(res.data.estimatedMins ?? null);
    } catch {
      // silently fail — keep last known status
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchOrder();
    // Poll until delivered
    const interval = setInterval(() => {
      if (status !== "delivered") fetchOrder();
    }, 8000);
    return () => clearInterval(interval);
  }, [fetchOrder, status]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-6 max-w-2xl">
      <div className="mb-6">
        <h1 className="text-2xl mb-2">Order Tracking</h1>
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-secondary rounded-full">
          <span className="text-sm text-muted-foreground">Order ID:</span>
          <span className="text-sm">{id}</span>
        </div>
      </div>

      <StatusTracker status={status} estimatedMins={estimatedMins ?? 0} />

      {status === "ready" && (
        <div className="mt-6 p-4 bg-emerald-50 border border-emerald-200 rounded-xl">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm text-emerald-900 mb-1">Your order is ready!</p>
              <p className="text-xs text-emerald-700">Please collect your order from the counter</p>
            </div>
          </div>
        </div>
      )}

      {status === "delivered" && (
        <div className="mt-6 p-6 bg-emerald-50 border border-emerald-200 rounded-xl text-center space-y-3">
          <div className="text-4xl">🎉</div>
          <p className="text-emerald-900">Order delivered successfully!</p>
          <p className="text-sm text-emerald-700">Thank you for your order. Enjoy your meal!</p>
        </div>
      )}
    </div>
  );
}
