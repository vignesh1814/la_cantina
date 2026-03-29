import { useState } from 'react';
import { useCart } from '../hooks/useCart';
import { useNavigate, Link } from 'react-router-dom';
import CartItem from '../components/CartItem';
import api from '../services/api';

const CartPage = () => {
  const { cart, clearCartState, loadCart } = useCart();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleCheckout = async () => {
    setLoading(true); setError('');
    try {
      const res = await api.post('/orders');
      clearCartState();
      navigate(`/orders/${res.data.order._id}`);
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Checkout failed');
      loadCart(); // Reload cart to catch any out-of-stock changes 
    } finally {
      setLoading(false);
    }
  };

  if (!cart || cart.items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <div className="w-24 h-24 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg className="w-12 h-12 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"></path></svg>
        </div>
        <h2 className="text-3xl font-bold text-slate-800 mb-2">Your cart is empty</h2>
        <p className="text-slate-500 mb-8">Looks like you haven't added anything to your cart yet.</p>
        <Link to="/" className="inline-block bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 px-8 rounded-xl shadow-md transition-all">
          Browse Canteens
        </Link>
      </div>
    );
  }

  const hasInvalidItems = cart.items.some(i => i.deleted || !i.isAvailable);
  const total = cart.items.filter(i => !i.deleted).reduce((s, i) => s + (i.price * i.qty), 0);

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-slate-800 mb-6 flex items-center">
        <svg className="w-8 h-8 mr-3 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"></path></svg>
        Checkout
      </h1>
      
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 p-4 rounded-xl mb-6 font-medium">
          {error}
        </div>
      )}
      
      {hasInvalidItems && (
        <div className="bg-amber-50 border border-amber-200 p-4 rounded-xl mb-6 flex items-start">
          <svg className="w-6 h-6 text-amber-500 mr-3 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
          <div>
            <h4 className="text-amber-800 font-bold">Action Required</h4>
            <p className="text-amber-700 mt-1">Some items are currently unavailable or have been removed. Please remove them before checking out.</p>
          </div>
        </div>
      )}

      <div className="mb-8">
        {cart.items.map(item => (
          <CartItem key={item.itemId || `del-${Math.random()}`} item={item} />
        ))}
      </div>

      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex flex-col sm:flex-row justify-between items-center">
        <div className="mb-4 sm:mb-0 text-center sm:text-left">
          <p className="text-slate-500 font-medium">Order Total</p>
          <h3 className="text-3xl font-black text-slate-800">₹{total}</h3>
        </div>
        <button 
          onClick={handleCheckout} 
          disabled={loading || hasInvalidItems}
          className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-300 disabled:shadow-none text-white font-bold py-3 px-10 rounded-xl shadow-lg shadow-emerald-600/30 active:scale-95 transition-all text-lg"
        >
          {loading ? 'Processing...' : 'Place Order'}
        </button>
      </div>
    </div>
  );
};

export default CartPage;
