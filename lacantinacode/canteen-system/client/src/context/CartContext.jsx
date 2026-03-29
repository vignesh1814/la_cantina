import { createContext, useState, useEffect, useContext } from 'react';
import api from '../services/api';
import { useAuth } from './AuthContext';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState(null);
  const { user } = useAuth(); // Depend on auth state

  const loadCart = async () => {
    if (!user || user.role === 'admin') {
      setCart(null); return; 
    }
    try {
      const res = await api.get('/cart');
      setCart(res.data);
    } catch (err) {
      console.error('Failed to load cart', err);
      // Optional: Handle token expiration specific to cart calls
    }
  };

  useEffect(() => {
    loadCart();
  }, [user]);

  const addToCart = async (itemId, qty = 1) => {
    const res = await api.post('/cart/add', { itemId, qty });
    setCart(res.data.cart);
  };

  const updateQuantity = async (itemId, qty) => {
    const res = await api.put(`/cart/update/${itemId}`, { qty });
    setCart(res.data.cart);
  };

  const clearCartState = () => setCart(null);

  const cartCount = cart?.items?.reduce((sum, item) => sum + item.qty, 0) || 0;

  return (
    <CartContext.Provider value={{ cart, cartCount, addToCart, updateQuantity, loadCart, clearCartState }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
