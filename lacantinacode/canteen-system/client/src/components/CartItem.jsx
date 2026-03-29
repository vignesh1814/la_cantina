import { useCart } from '../context/CartContext';

const CartItem = ({ item }) => {
  const { updateQuantity } = useCart();

  return (
    <div className="card" style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
      <div>
        <h4 style={{margin: '0 0 0.5rem 0'}}>
          {item.name} {item.deleted && <span style={{color: 'red'}}>(Removed)</span>}
          {!item.deleted && !item.isAvailable && <span style={{color: 'orange'}}>(Unavailable)</span>}
        </h4>
        <p style={{margin: 0}}>₹{item.price} x {item.qty} = <b>₹{item.price * item.qty}</b></p>
      </div>
      <div style={{display: 'flex', alignItems: 'center', gap: '1rem'}}>
        <div style={{display:'flex', gap:'0.25rem'}}>
          <button onClick={() => updateQuantity(item.itemId, item.qty - 1)}>-</button>
          <span style={{padding: '0.5rem'}}>{item.qty}</span>
          <button onClick={() => updateQuantity(item.itemId, item.qty + 1)} disabled={item.deleted || !item.isAvailable}>+</button>
        </div>
        <button onClick={() => updateQuantity(item.itemId, 0)} style={{backgroundColor: '#ef4444'}}>Remove</button>
      </div>
    </div>
  );
};

export default CartItem;
