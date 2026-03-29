import { Outlet } from "react-router";
import { AuthProvider } from "../context/AuthContext";
import { CartProvider } from "../context/CartContext";
import { Navbar } from "../components/Navbar";
import { TelanganaLineRule } from "../components/TelanganaLineRule";

export function RootLayout() {
  return (
    <AuthProvider>
      <CartProvider>
        {/* No solid bg here — body shows Telangana line pattern + scrim */}
        <div className="min-h-screen">
          <Navbar />
          <TelanganaLineRule />
          <main className="pb-4 relative">
            <Outlet />
          </main>
        </div>
      </CartProvider>
    </AuthProvider>
  );
}
