import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api';

const CanteenPage = () => {
  const { id } = useParams();
  const [stalls, setStalls] = useState([]);
  const [canteenName, setCanteenName] = useState('Loading...');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // In a full app, we might want a GET /canteen/:id route to get the single canteen details
    // For now we can just rely on the stalls list.
    api.get(`/canteens/${id}/stalls`)
      .then(res => {
        setStalls(res.data);
        setCanteenName('Stalls'); // We'll just genericize or fetch if needed
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-emerald-500"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <Link to="/" className="inline-flex items-center text-emerald-600 hover:text-emerald-700 font-medium mb-6 transition-colors">
        <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path></svg>
        Back to Canteens
      </Link>
      
      <h1 className="text-3xl font-bold text-slate-800 mb-2">Food Stalls</h1>
      <p className="text-slate-500 mb-8">What are you craving today?</p>

      {stalls.length === 0 ? (
        <div className="text-center py-12 bg-slate-50 rounded-2xl border border-slate-100">
          <p className="text-slate-500 text-lg">No stalls are currently active in this canteen.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-6">
          {stalls.map(stall => (
            <Link 
              key={stall._id} 
              to={`/stalls/${stall._id}/menu`}
              className="flex items-center bg-white rounded-2xl p-4 shadow-sm hover:shadow-md border border-slate-100 transition-all transform hover:-translate-y-1"
            >
              <img 
                src={stall.imageUrl || 'https://via.placeholder.com/150'} 
                alt={stall.name}
                className="w-24 h-24 rounded-xl object-cover shadow-sm bg-slate-100"
              />
              <div className="ml-5">
                <h3 className="text-xl font-bold text-slate-800">{stall.name}</h3>
                <p className="text-emerald-600 font-medium text-sm mt-1">View Menu →</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default CanteenPage;
