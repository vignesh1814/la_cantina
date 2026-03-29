import { createContext, useContext, useState, ReactNode } from "react";
import { useNavigate } from "react-router";

interface User {
  id: string;
  name: string;
  email: string;
  role: "student" | "stall_owner" | "admin";
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string, rememberMe?: boolean) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    const savedUser = localStorage.getItem("user");
    return savedUser ? JSON.parse(savedUser) : null;
  });
  const navigate = useNavigate();

  const login = async (email: string, password: string, rememberMe = false) => {
    // Mock API call - replace with actual API
    const mockUser: User = {
      id: "1",
      name: email.split("@")[0],
      email,
      role: email.includes("admin") ? "admin" : email.includes("owner") ? "stall_owner" : "student",
    };

    setUser(mockUser);
    if (rememberMe) {
      localStorage.setItem("user", JSON.stringify(mockUser));
    }
  };

  const register = async (name: string, email: string, password: string) => {
    // Mock API call - replace with actual API
    const mockUser: User = {
      id: "1",
      name,
      email,
      role: "student",
    };

    setUser(mockUser);
    localStorage.setItem("user", JSON.stringify(mockUser));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        register,
        logout,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
