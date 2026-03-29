import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api';
import FoodCard from '../components/FoodCard';
import { useCart } from '../hooks/useCart';

const StallMenuPage = () => {
  const { id } = useParams();
  const [stall, setStall] = useState(null);
  const [menu, setMenu] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState(null);
  const { cart, clearCartState } = useCart(); // Assuming you have a way to clear cart easily or we just warn

  useEffect(() => {
    const fetchMenu = async () => {
      try {
        const res = await api.get(`/stalls/${id}/menu`);
        setStall(res.data.stall);
        setMenu(res.data.menu);
      } catch (err) {
        console.error('Failed to fetch menu:', err);
        setErrorMsg('Failed to fetch menu.');
      } finally {
        setLoading(false);
      }
    };
    fetchMenu();
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-emerald-500"></div>
      </div>
    );
  }

  // Check if cart has items from another stall
  const hasCrossStallConflict = cart?.items?.length > 0 && cart.stallId && cart.stallId !== id;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {stall && (
        <Link 
          to={`/canteens/${stall.canteenId}/stalls`} 
          className="inline-flex items-center text-emerald-600 hover:text-emerald-700 font-medium mb-6 transition-colors"
        >
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path></svg>
          Back to Stalls
        </Link>
      )}

      {stall && (
        <div className="flex items-center space-x-4 mb-8">
          <img 
            src={stall.imageUrl || 'https://via.placeholder.com/150'} 
            alt={stall.name}
            className="w-20 h-20 rounded-2xl object-cover shadow-sm"
          />
          <div>
            <h1 className="text-3xl font-bold text-slate-800">{stall.name}</h1>
            <p className="text-slate-500">Select items to add to your order</p>
          </div>
        </div>
      )}

      {errorMsg && (
        <div className="bg-red-50 text-red-600 p-4 rounded-xl mb-6">
          {errorMsg}
        </div>
      )}

      {hasCrossStallConflict && (
        <div className="bg-amber-50 border border-amber-200 p-4 rounded-xl mb-8 flex flex-col sm:flex-row items-center justify-between">
          <div>
            <h3 className="text-amber-800 font-bold">Cart Conflict</h3>
            <p className="text-amber-700 mt-1">You already have items from a different stall in your cart.</p>
          </div>
          <Link to="/cart" className="mt-4 sm:mt-0 bg-amber-500 hover:bg-amber-600 text-white px-4 py-2 rounded-lg font-medium shadow-sm transition-colors">
            View Cart
          </Link>
        </div>
      )}

      {menu.length === 0 ? (
        <div className="text-center py-12 bg-slate-50 rounded-2xl border border-slate-100 mt-6">
          <p className="text-slate-500 text-lg">No items available at this stall.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {menu.map(item => (
            <FoodCard 
              key={item._id} 
              item={item} 
              disabled={hasCrossStallConflict}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default StallMenuPage;
