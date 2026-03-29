import { Outlet } from "react-router";
import { AuthProvider } from "../context/AuthContext";
import { CartProvider } from "../context/CartContext";
import { Navbar } from "../components/Navbar";

export function RootLayout() {
  return (
    <AuthProvider>
      <CartProvider>
        <div className="min-h-screen bg-background">
          <Navbar />
          <main className="pb-4">
            <Outlet />
          </main>
        </div>
      </CartProvider>
    </AuthProvider>
  );
}
