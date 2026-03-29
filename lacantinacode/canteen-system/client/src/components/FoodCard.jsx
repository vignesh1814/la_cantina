import { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useCart } from '../hooks/useCart';

const FoodCard = ({ item, disabled }) => {
  const { user } = useAuth();
  const { addToCart } = useCart();
  const [qty, setQty] = useState(1);
  const [adding, setAdding] = useState(false);

  const handleAdd = async () => {
    setAdding(true);
    try {
      await addToCart(item._id, qty);
    } catch (err) {
      alert(err.response?.data?.error || err.message || 'Error adding to cart');
    } finally {
      setAdding(false);
    }
  };

  return (
    <div className={`flex flex-col sm:flex-row bg-white rounded-2xl p-4 shadow-sm border border-slate-100 transition-all ${disabled ? 'opacity-60 grayscale' : 'hover:shadow-md hover:-translate-y-1'}`}>
      <img 
        src={item.imageUrl || 'https://via.placeholder.com/300?text=Food'} 
        alt={item.name}
        className="w-full sm:w-32 h-32 rounded-xl object-cover shadow-sm bg-slate-100 mb-4 sm:mb-0"
      />
      <div className="sm:ml-5 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex justify-between items-start">
            <h3 className="text-xl font-bold text-slate-800 leading-tight">{item.name}</h3>
            <span className="text-emerald-700 bg-emerald-50 px-2 py-1 rounded-md text-xs font-bold leading-none">{item.category}</span>
          </div>
          <p className="text-2xl font-black text-slate-800 mt-2">₹{item.price}</p>
        </div>
        
        <div className="mt-4 flex items-center justify-between">
          {!item.isAvailable ? (
            <span className="inline-flex items-center px-3 py-1 bg-red-50 text-red-600 rounded-full text-sm font-bold">
              <span className="w-2 h-2 rounded-full bg-red-500 mr-2"></span> Out of Stock
            </span>
          ) : user?.role === 'student' ? (
            <div className="flex items-center space-x-3 w-full sm:w-auto mt-2">
              <div className="flex items-center bg-slate-50 border border-slate-200 rounded-lg overflow-hidden">
                <button 
                  onClick={() => setQty(Math.max(1, qty - 1))}
                  className="px-3 py-1.5 text-slate-600 hover:bg-slate-200 transition-colors font-bold"
                  disabled={disabled}
                >-</button>
                <div className="w-8 text-center font-bold text-slate-800">{qty}</div>
                <button 
                  onClick={() => setQty(qty + 1)}
                  className="px-3 py-1.5 text-slate-600 hover:bg-slate-200 transition-colors font-bold"
                  disabled={disabled}
                >+</button>
              </div>
              <button 
                onClick={handleAdd}
                disabled={disabled || adding}
                className="flex-1 sm:flex-none bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-300 text-white font-bold py-2 px-6 rounded-xl shadow-md shadow-emerald-600/20 active:scale-95 transition-all"
              >
                {adding ? 'Adding...' : 'Add'}
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};

export default FoodCard;
