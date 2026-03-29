import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

const DashboardPage = () => {
  const [canteens, setCanteens] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/canteens')
      .then(res => {
        setCanteens(res.data);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-emerald-500"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-slate-800 mb-2">Our Canteens</h1>
      <p className="text-slate-500 mb-8">Select a canteen to view its food stalls.</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {canteens.map(canteen => (
          <Link 
            key={canteen._id} 
            to={`/canteens/${canteen._id}/stalls`}
            className="group relative rounded-2xl overflow-hidden bg-white shadow-md hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 block"
          >
            <div className="aspect-[4/3] w-full overflow-hidden">
              <img 
                src={canteen.imageUrl || 'https://via.placeholder.com/800x600?text=Canteen'} 
                alt={canteen.name}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
              />
            </div>
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>
            <div className="absolute bottom-0 left-0 p-5">
              <h2 className="text-2xl font-bold text-white drop-shadow-md">{canteen.name}</h2>
              <p className="text-emerald-300 text-sm font-medium mt-1">Tap to explore stalls</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default DashboardPage;
