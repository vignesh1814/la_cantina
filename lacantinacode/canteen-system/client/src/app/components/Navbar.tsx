import { Link, useLocation } from "react-router";
import { ShoppingCart, UtensilsCrossed, User, LogOut, LayoutDashboard, Shield } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

export function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const { totalItems } = useCart();
  const location = useLocation();

  const isAuthPage = location.pathname === "/login" || location.pathname === "/register";

  return (
    <nav className="sticky top-0 z-50 bg-card/85 backdrop-blur-md border-b border-border shadow-sm relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.16] bg-[url('/assets/telangana-line-pattern.png')] bg-repeat [background-size:420px_auto]"
      />
      <div className="container mx-auto px-4 relative z-10">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
              <UtensilsCrossed className="w-6 h-6 text-primary-foreground" />
            </div>
            <span className="font-brand brand-shadow text-xl text-foreground hidden sm:inline">
              LaCantina
            </span>
          </Link>

          <div className="flex items-center gap-4">
            {!isAuthenticated && !isAuthPage && (
              <>
                <Link
                  to="/login"
                  className="px-4 py-2 text-sm text-foreground hover:text-primary transition-colors"
                >
                  Log In
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 text-sm bg-primary text-primary-foreground rounded-lg hover:bg-accent transition-colors"
                >
                  Sign Up
                </Link>
              </>
            )}

            {isAuthenticated && (
              <>
                <span className="text-sm text-muted-foreground hidden sm:inline">
                  Hi, {user?.name.split(" ")[0]}
                </span>

                {user?.role === "student" && (
                  <Link to="/cart" className="relative p-2 hover:bg-secondary rounded-lg transition-colors">
                    <ShoppingCart className="w-5 h-5 text-foreground" />
                    {totalItems > 0 && (
                      <span className="absolute -top-1 -right-1 w-5 h-5 bg-destructive text-destructive-foreground text-xs rounded-full flex items-center justify-center">
                        {totalItems}
                      </span>
                    )}
                  </Link>
                )}

                {user?.role === "stall_owner" && (
                  <Link
                    to="/owner"
                    className="flex items-center gap-2 px-3 py-2 text-sm bg-secondary text-secondary-foreground rounded-lg hover:bg-muted transition-colors"
                  >
                    <LayoutDashboard className="w-4 h-4" />
                    <span className="hidden sm:inline">Stall Dashboard</span>
                  </Link>
                )}

                {user?.role === "admin" && (
                  <Link
                    to="/admin"
                    className="flex items-center gap-2 px-3 py-2 text-sm bg-secondary text-secondary-foreground rounded-lg hover:bg-muted transition-colors"
                  >
                    <Shield className="w-4 h-4" />
                    <span className="hidden sm:inline">Admin Panel</span>
                  </Link>
                )}

                <button
                  onClick={logout}
                  className="p-2 hover:bg-secondary rounded-lg transition-colors"
                  aria-label="Logout"
                >
                  <LogOut className="w-5 h-5 text-foreground" />
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
