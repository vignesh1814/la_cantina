import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const FoodCard = ({ item }) => {
  const { user } = useAuth();
  const { addToCart } = useCart();
  const [qty, setQty] = useState(1);

  const handleAdd = () => addToCart(item._id, qty);

  return (
    <div className="card">
      <h3 style={{marginTop: 0}}>{item.name}</h3>
      <p style={{color: '#6b7280'}}>{item.category}</p>
      <p style={{fontWeight: 'bold', fontSize: '1.25rem'}}>₹{item.price}</p>
      
      {!item.isAvailable ? (
        <p style={{color: 'red'}}>Out of Stock</p>
      ) : user?.role === 'student' ? (
        <div style={{display: 'flex', gap: '0.5rem', marginTop: '1rem'}}>
          <input 
            type="number" min="1" value={qty} 
            onChange={e => setQty(Number(e.target.value))} 
            style={{width: '60px', marginBottom: 0}}
          />
          <button onClick={handleAdd}>Add to Cart</button>
        </div>
      ) : null}
    </div>
  );
};

export default FoodCard;
