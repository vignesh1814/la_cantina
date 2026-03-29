import { User, Clock, Package } from "lucide-react";

interface OrderCardProps {
  order: {
    id: string;
    studentName: string;
    items: { name: string; quantity: number }[];
    totalPrice: number;
    status: string;
    estimatedMins?: number;
  };
  isAdmin: boolean;
  onStatusUpdate: (orderId: string, newStatus: string, estimatedMins?: number) => void;
}

export function OrderCard({ order, isAdmin, onStatusUpdate }: OrderCardProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case "placed":
        return "bg-blue-100 text-blue-700";
      case "preparing":
        return "bg-amber-100 text-amber-700";
      case "ready":
        return "bg-emerald-100 text-emerald-700";
      case "delivered":
        return "bg-gray-100 text-gray-700";
      default:
        return "bg-secondary text-secondary-foreground";
    }
  };

  const getActionButtons = () => {
    if (order.status === "placed") {
      return (
        <button
          onClick={() => onStatusUpdate(order.id, "preparing")}
          className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-accent transition-colors text-sm"
        >
          Start Prep
        </button>
      );
    }
    if (order.status === "preparing") {
      return (
        <button
          onClick={() => onStatusUpdate(order.id, "ready")}
          className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors text-sm"
        >
          Mark Ready
        </button>
      );
    }
    if (order.status === "ready") {
      return (
        <button
          onClick={() => onStatusUpdate(order.id, "delivered")}
          className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors text-sm"
        >
          Deliver
        </button>
      );
    }
    return null;
  };

  return (
    <div className="bg-card border border-border rounded-2xl p-5 space-y-4">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3 flex-1">
          <div className="w-10 h-10 bg-secondary rounded-full flex items-center justify-center flex-shrink-0">
            <User className="w-5 h-5 text-muted-foreground" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <h3 className="text-base">{order.studentName}</h3>
              <span className={`px-2 py-0.5 rounded-full text-xs ${getStatusColor(order.status)}`}>
                {order.status}
              </span>
            </div>
            <p className="text-sm text-muted-foreground">Order #{order.id}</p>
          </div>
        </div>
        {!isAdmin && getActionButtons()}
      </div>

      <div className="space-y-2">
        {order.items.map((item, idx) => (
          <div key={idx} className="flex justify-between text-sm">
            <span className="text-muted-foreground">
              {item.name} × {item.quantity}
            </span>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between pt-3 border-t border-border">
        <span className="text-sm text-muted-foreground">Total</span>
        <span className="text-lg text-primary">₹{order.totalPrice}</span>
      </div>

      {isAdmin && (
        <div className="flex gap-3 pt-2">
          <select
            value={order.status}
            onChange={(e) => onStatusUpdate(order.id, e.target.value)}
            className="flex-1 px-3 py-2 bg-input-background border border-border rounded-lg text-sm"
          >
            <option value="placed">Placed</option>
            <option value="preparing">Preparing</option>
            <option value="ready">Ready</option>
            <option value="delivered">Delivered</option>
          </select>
          {order.status === "preparing" && (
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-muted-foreground" />
              <input
                type="number"
                value={order.estimatedMins || 0}
                onChange={(e) => onStatusUpdate(order.id, order.status, parseInt(e.target.value))}
                className="w-16 px-2 py-2 bg-input-background border border-border rounded-lg text-sm"
                min="0"
              />
              <span className="text-sm text-muted-foreground">min</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
