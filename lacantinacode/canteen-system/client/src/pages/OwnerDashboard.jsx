import React, { useState, useEffect } from 'react';
import api from '../services/api';

const OwnerDashboard = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchOrders = async () => {
    try {
      const res = await api.get('/owner/orders');
      setOrders(res.data);
    } catch (err) {
      console.error('Failed to fetch orders:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
    const interval = setInterval(fetchOrders, 10000); // Poll every 10s
    return () => clearInterval(interval);
  }, []);

  const updateStatus = async (id, newStatus) => {
    try {
      await api.put(`/owner/orders/${id}/status`, { status: newStatus });
      fetchOrders(); // Refresh order list immediately
    } catch (err) {
      alert('Failed to update status');
    }
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'Placed': return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'Preparing': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'Ready': return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      default: return 'bg-slate-100 text-slate-800 border-slate-200';
    }
  };

  if (loading) return <div className="text-center py-20">Loading orders...</div>;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex justify-between items-end mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">Incoming Orders</h1>
          <p className="text-slate-500 mt-1">Manage your stall's active queue</p>
        </div>
        <div className="bg-emerald-50 text-emerald-700 px-4 py-2 rounded-xl font-bold border border-emerald-100 flex items-center shadow-sm">
          <span className="w-2 h-2 rounded-full bg-emerald-500 mr-2 animate-pulse"></span>
          Live updating
        </div>
      </div>

      {orders.length === 0 ? (
        <div className="bg-slate-50 border border-slate-100 rounded-3xl p-12 text-center">
          <svg className="w-16 h-16 text-slate-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 002-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path></svg>
          <h3 className="text-xl font-bold text-slate-700">No active orders right now</h3>
          <p className="text-slate-500 mt-2">When students place orders, they will appear here instantly.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {orders.map(order => (
            <div key={order._id} className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-start mb-4">
                  <div className={`px-3 py-1 rounded-lg text-xs font-bold uppercase tracking-wider border ${getStatusColor(order.status)}`}>
                    {order.status}
                  </div>
                  <span className="text-slate-400 text-sm font-medium">#{order._id.slice(-6).toUpperCase()}</span>
                </div>
                
                <h3 className="text-lg font-bold text-slate-800">{order.userId?.name || 'Student'}</h3>
                <div className="mt-4 space-y-3">
                  {order.items.map(item => (
                    <div key={item.itemId} className="flex justify-between items-center text-sm border-b border-slate-50 pb-2">
                      <span className="font-medium text-slate-700"><span className="text-emerald-600 font-bold mr-2">{item.qty}x</span>{item.name}</span>
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="mt-6 pt-6 border-t border-slate-100 flex justify-between items-end">
                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Total</p>
                  <p className="text-2xl font-black text-slate-800 leading-none">₹{order.totalPrice}</p>
                </div>
                
                <div className="flex space-x-2">
                  {order.status === 'Placed' && (
                    <button 
                      onClick={() => updateStatus(order._id, 'Preparing')}
                      className="bg-blue-500 hover:bg-blue-600 active:scale-95 text-white px-4 py-2 rounded-xl text-sm font-bold shadow-sm transition-all"
                    >
                      Start Prep
                    </button>
                  )}
                  {order.status === 'Preparing' && (
                    <button 
                      onClick={() => updateStatus(order._id, 'Ready')}
                      className="bg-emerald-500 hover:bg-emerald-600 active:scale-95 text-white px-4 py-2 rounded-xl text-sm font-bold shadow-sm transition-all"
                    >
                      Mark Ready
                    </button>
                  )}
                  {order.status === 'Ready' && (
                    <button 
                      onClick={() => updateStatus(order._id, 'Delivered')}
                      className="bg-slate-800 hover:bg-slate-700 active:scale-95 text-white px-4 py-2 rounded-xl text-sm font-bold shadow-sm transition-all"
                    >
                      Deliver
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default OwnerDashboard;
