import { useNavigate } from "react-router";
import { ArrowLeft, MapPinOff } from "lucide-react";

export function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <div className="container mx-auto px-4 py-14 max-w-2xl">
      <div className="bg-card/80 backdrop-blur-sm border border-border rounded-3xl p-8 text-center">
        <div className="w-20 h-20 mx-auto rounded-2xl bg-secondary flex items-center justify-center mb-5">
          <MapPinOff className="w-9 h-9 text-muted-foreground" />
        </div>
        <h1 className="text-2xl mb-2">Page not found</h1>
        <p className="text-sm text-muted-foreground mb-6">
          The page you’re looking for doesn’t exist (or has moved).
        </p>
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 px-5 py-3 bg-primary text-primary-foreground rounded-xl hover:bg-accent transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Go back
        </button>
      </div>
    </div>
  );
}

