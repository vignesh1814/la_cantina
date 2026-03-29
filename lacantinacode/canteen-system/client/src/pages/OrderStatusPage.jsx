import { useParams, Link } from 'react-router-dom';
import { useOrderPolling } from '../hooks/useOrderPolling';
import StatusTracker from '../components/StatusTracker';

const OrderStatusPage = () => {
  const { id } = useParams();
  const { status, estimatedMins, error } = useOrderPolling(id, 5000); // Poll every 5 seconds

  if (error) {
    return (
      <div className="max-w-md mx-auto mt-20 p-8 bg-red-50 border border-red-200 rounded-2xl text-center">
        <svg className="w-16 h-16 text-red-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
        <h3 className="text-xl font-bold text-red-800 mb-2">Order Not Found</h3>
        <p className="text-red-600 mb-6">Failed to load this order. It might not exist or you don't have permission to view it.</p>
        <Link to="/" className="inline-block bg-slate-800 hover:bg-slate-700 text-white font-bold py-2 px-6 rounded-xl transition-colors">
          Return Home
        </Link>
      </div>
    );
  }

  if (!status) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-emerald-500"></div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8">
        <h1 className="text-3xl font-bold text-slate-800">Order Tracker</h1>
        <div className="mt-2 sm:mt-0 bg-slate-100 text-slate-600 font-medium px-4 py-2 rounded-lg text-sm border border-slate-200 tracking-wide">
          ID: <span className="font-bold text-slate-800 uppercase">{id.slice(-6)}</span>
        </div>
      </div>
      
      <div className="mb-12">
        <StatusTracker status={status} estimatedMins={estimatedMins} />
      </div>

      {status === 'Ready' && (
        <div className="text-center bg-emerald-50 border-2 border-emerald-200 p-8 rounded-2xl shadow-sm transform transition-all hover:scale-105">
          <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-10 h-10 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
          </div>
          <h2 className="text-2xl font-black text-emerald-800 mb-2">Your order is ready!</h2>
          <p className="text-emerald-700 font-medium text-lg">Head to the stall and present your Order ID at the counter.</p>
        </div>
      )}

      {status === 'Delivered' && (
        <div className="text-center bg-white border border-slate-200 p-8 rounded-2xl shadow-sm">
          <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-4xl">🎉</span>
          </div>
          <h3 className="text-2xl font-bold text-slate-800 mb-2">Hope you enjoyed your meal!</h3>
          <p className="text-slate-500 mb-6 font-medium">Thank you for ordering with LaCantina.</p>
          <Link to="/" className="inline-block bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 px-8 rounded-xl shadow-md transition-all">
            Order Again
          </Link>
        </div>
      )}
    </div>
  );
};

export default OrderStatusPage;
