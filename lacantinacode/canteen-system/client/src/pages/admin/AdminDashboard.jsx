import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import OrderCard from '../../components/OrderCard';

const AdminDashboard = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchOrders = async () => {
    try {
      const res = await api.get('/admin/orders');
      setOrders(res.data);
    } catch (err) {
      console.error('Failed to load admin orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
    const intervalId = setInterval(fetchOrders, 10000); // Admin poll every 10s
    return () => clearInterval(intervalId);
  }, []);

  const handleStatusUpdate = async (id, status, estimatedMins) => {
    try {
      await api.put(`/admin/orders/${id}/status`, { status, estimatedMins });
      fetchOrders(); // Refresh table
    } catch (err) {
      alert('Error updating order');
    }
  };

  if (loading) return <div>Loading dashboard...</div>;

  return (
    <div>
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
        <h2>Orders Management</h2>
        <Link to="/admin/menu">Manage Menu</Link>
      </div>

      <div style={{marginTop: '2rem'}}>
        {orders.length === 0 ? <p>No orders yet.</p> : (
          <div style={{display: 'flex', flexDirection: 'column', gap: '1rem'}}>
            {orders.map(order => (
              <OrderCard 
                key={order._id} 
                order={order} 
                isAdmin={true} 
                onStatusUpdate={handleStatusUpdate} 
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
