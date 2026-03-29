import { useCart } from '../hooks/useCart';

const CartItem = ({ item }) => {
  const { updateQuantity } = useCart();

  const handleUpdate = (newQty) => {
    updateQuantity(item.itemId, newQty);
  };

  const isInvalid = item.deleted || !item.isAvailable;

  return (
    <div className={`flex items-center justify-between p-4 mb-4 bg-white rounded-2xl shadow-sm border border-slate-100 ${isInvalid ? 'bg-red-50/50 border-red-100' : ''}`}>
      <div className="flex-1">
        <h4 className="text-lg font-bold text-slate-800 flex items-center">
          {item.name} 
          {item.deleted && <span className="ml-2 text-xs font-bold px-2 py-1 bg-red-100 text-red-600 rounded-md">Removed</span>}
          {!item.deleted && !item.isAvailable && <span className="ml-2 text-xs font-bold px-2 py-1 bg-amber-100 text-amber-600 rounded-md">Unavailable</span>}
        </h4>
        <p className="text-slate-500 mt-1">₹{item.price} x {item.qty} = <b className="text-slate-800">₹{item.price * item.qty}</b></p>
      </div>
      
      <div className="flex items-center space-x-4">
        <div className={`flex items-center border rounded-lg overflow-hidden ${isInvalid ? 'bg-slate-50 border-slate-200' : 'bg-white border-slate-200'}`}>
          <button 
            onClick={() => handleUpdate(item.qty - 1)}
            className="px-3 py-1.5 text-slate-600 hover:bg-slate-100 font-bold transition-colors"
          >-</button>
          <span className="w-8 text-center font-bold text-slate-800">{item.qty}</span>
          <button 
            onClick={() => handleUpdate(item.qty + 1)} 
            disabled={isInvalid}
            className="px-3 py-1.5 text-slate-600 hover:bg-slate-100 font-bold disabled:opacity-50 disabled:bg-slate-50 transition-colors"
          >+</button>
        </div>
        
        <button 
          onClick={() => handleUpdate(0)} 
          className="text-red-500 hover:text-red-700 bg-red-50 hover:bg-red-100 p-2 rounded-xl transition-colors"
          title="Remove item"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
        </button>
      </div>
    </div>
  );
};

export default CartItem;
