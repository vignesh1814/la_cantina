import { useState, useEffect } from 'react';
import api from '../services/api';

export const useOrderPolling = (orderId, intervalMs = 5000) => {
  const [status, setStatus] = useState(null);
  const [estimatedMins, setEstimatedMins] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let intervalId;
    
    const fetchStatus = async () => {
      try {
        const res = await api.get(`/orders/${orderId}/status`);
        setStatus(res.data.status);
        setEstimatedMins(res.data.estimatedMins);
      } catch (err) {
        setError(err);
      }
    };

    if (orderId) {
      fetchStatus();
      intervalId = setInterval(fetchStatus, intervalMs);
    }

    return () => clearInterval(intervalId); // Cleanup on unmount
  }, [orderId, intervalMs]);

  return { status, estimatedMins, error };
};
