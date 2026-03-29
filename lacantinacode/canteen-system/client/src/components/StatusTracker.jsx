import React from 'react';

const StatusTracker = ({ status, estimatedMins }) => {
  const statuses = ['Placed', 'Preparing', 'Ready', 'Delivered'];
  const currentIndex = statuses.indexOf(status);

  // Define icon SVGs for each step
  const getIcon = (step, idx) => {
    if (idx < currentIndex) {
      // Completed - Checkmark
      return <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path></svg>;
    }
    
    switch(step) {
      case 'Placed': return <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>;
      case 'Preparing': return <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.656 7.343A7.975 7.975 0 0120 13a7.975 7.975 0 01-2.343 5.657z"></path></svg>;
      case 'Ready': return <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>;
      case 'Delivered': return <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"></path></svg>;
      default: return null;
    }
  };

  return (
    <div className="bg-white rounded-2xl p-6 md:p-10 shadow-sm border border-slate-100">
      <div className="relative mb-10">
        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-slate-100 rounded-full"></div>
        {currentIndex > 0 && (
          <div 
            className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-emerald-500 rounded-full transition-all duration-700 ease-in-out" 
            style={{ width: `${(currentIndex / (statuses.length - 1)) * 100}%` }}
          ></div>
        )}
        
        <div className="relative flex justify-between">
          {statuses.map((step, idx) => {
            const isCompleted = idx < currentIndex;
            const isCurrent = idx === currentIndex;
            const isPending = idx > currentIndex;
            
            let colorClasses = "bg-white border-slate-200 text-slate-300";
            if (isCompleted) colorClasses = "bg-emerald-500 border-emerald-500 text-white";
            else if (isCurrent) colorClasses = "bg-emerald-100 border-emerald-500 text-emerald-600 shadow-md ring-4 ring-emerald-50";

            return (
              <div key={idx} className="flex flex-col items-center group">
                <div className={`w-10 h-10 md:w-12 md:h-12 rounded-full border-2 flex items-center justify-center transition-all duration-300 z-10 ${colorClasses} ${isCurrent ? 'scale-110' : ''}`}>
                  {getIcon(step, idx)}
                </div>
                <div className="absolute mt-14 text-center">
                  <span className={`text-xs md:text-sm font-bold ${isCurrent ? 'text-emerald-700' : isCompleted ? 'text-slate-700' : 'text-slate-400'}`}>
                    {step}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {status === 'Preparing' && estimatedMins > 0 && (
        <div className="mt-14 bg-blue-50 border border-blue-100 rounded-xl p-4 flex items-center shadow-sm">
          <div className="bg-blue-100 p-2 rounded-lg text-blue-600 mr-4">
            <svg className="w-6 h-6 animate-spin-slow" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
          </div>
          <div>
            <p className="text-blue-800 font-bold">Chef is currently preparing your meal</p>
            <p className="text-blue-600 text-sm mt-0.5">Estimated time remaining: <b>{estimatedMins} minutes</b></p>
          </div>
        </div>
      )}
    </div>
  );
};

export default StatusTracker;
