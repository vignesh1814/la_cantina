import { useState } from 'react';
import { useCart } from '../context/CartContext';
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
      setError(err);
      loadCart(); // Reload cart to catch any out-of-stock changes 
    } finally {
      setLoading(false);
    }
  };

  if (!cart || cart.items.length === 0) {
    return (
      <div style={{textAlign: 'center', marginTop: '3rem'}}>
        <h3>Your cart is empty</h3>
        <Link to="/menu">Browse Menu</Link>
      </div>
    );
  }

  const hasInvalidItems = cart.items.some(i => i.deleted || !i.isAvailable);
  const total = cart.items.filter(i => !i.deleted).reduce((s, i) => s + (i.price * i.qty), 0);

  return (
    <div style={{maxWidth: '800px', margin: '0 auto'}}>
      <h2>Your Cart</h2>
      {error && <div className="error">{error}</div>}
      
      {hasInvalidItems && (
        <div style={{backgroundColor: '#fffbeb', color: '#b45309', padding: '1rem', borderRadius: '4px', marginBottom: '1rem'}}>
          Some items are currently unavailable or have been removed from the menu. Please remove them before checking out.
        </div>
      )}

      {cart.items.map(item => (
        <CartItem key={item.itemId || 'deleted'} item={item} />
      ))}

      <div style={{marginTop: '2rem', textAlign: 'right', padding: '1rem', background: 'white', borderRadius: '8px'}}>
        <h3 style={{marginTop: 0}}>Total: ₹{total}</h3>
        <button 
          onClick={handleCheckout} 
          disabled={loading || hasInvalidItems}
          style={{padding: '0.75rem 2rem', fontSize: '1.1rem'}}
        >
          {loading ? 'Processing...' : 'Place Order'}
        </button>
      </div>
    </div>
  );
};

export default CartPage;
