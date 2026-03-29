import { Package, Clock, ChefHat, CheckCircle2, Loader2 } from "lucide-react";

type OrderStatus = "placed" | "preparing" | "ready" | "delivered";

interface StatusTrackerProps {
  status: OrderStatus;
  estimatedMins: number;
}

const statusSteps = [
  { key: "placed", label: "Order Placed", icon: Package },
  { key: "preparing", label: "Preparing", icon: ChefHat },
  { key: "ready", label: "Ready", icon: CheckCircle2 },
  { key: "delivered", label: "Delivered", icon: CheckCircle2 },
];

export function StatusTracker({ status, estimatedMins }: StatusTrackerProps) {
  const currentIndex = statusSteps.findIndex((step) => step.key === status);

  return (
    <div className="bg-card border border-border rounded-2xl p-6">
      <div className="space-y-6">
        {statusSteps.map((step, index) => {
          const Icon = step.icon;
          const isCompleted = index < currentIndex;
          const isCurrent = index === currentIndex;
          const isPending = index > currentIndex;

          return (
            <div key={step.key} className="flex gap-4">
              <div className="flex flex-col items-center">
                <div
                  className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${
                    isCompleted
                      ? "bg-emerald-100 text-emerald-600"
                      : isCurrent
                      ? "bg-primary text-primary-foreground ring-4 ring-primary/20 scale-110"
                      : "bg-secondary text-muted-foreground"
                  }`}
                >
                  {isCurrent && step.key === "preparing" ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <Icon className="w-5 h-5" />
                  )}
                </div>
                {index < statusSteps.length - 1 && (
                  <div className={`w-0.5 h-12 mt-2 ${isCompleted ? "bg-emerald-400" : "bg-border"}`} />
                )}
              </div>

              <div className="flex-1 pb-8">
                <h3
                  className={`mb-1 ${
                    isPending ? "text-muted-foreground" : ""
                  }`}
                >
                  {step.label}
                </h3>
                {isCurrent && step.key === "preparing" && (
                  <div className="mt-2 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                    <div className="flex items-center gap-2 text-sm text-blue-900">
                      <Clock className="w-4 h-4" />
                      <span>Estimated time: {estimatedMins} mins</span>
                    </div>
                  </div>
                )}
                {isCompleted && (
                  <p className="text-sm text-muted-foreground">Completed</p>
                )}
                {isCurrent && step.key !== "preparing" && (
                  <p className="text-sm text-muted-foreground">In progress</p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
