import { useParams, Link } from 'react-router-dom';
import { useOrderPolling } from '../hooks/useOrderPolling';
import StatusTracker from '../components/StatusTracker';

const OrderStatusPage = () => {
  const { id } = useParams();
  const { status, estimatedMins, error } = useOrderPolling(id, 5000); // Poll every 5 seconds

  if (error) {
    return (
      <div className="container" style={{textAlign: 'center', marginTop: '2rem'}}>
        <div className="error">Failed to load order. It might not exist or you don't have permission.</div>
        <Link to="/menu">Return to Menu</Link>
      </div>
    );
  }

  if (!status) return <div>Loading order status...</div>;

  return (
    <div style={{maxWidth: '600px', margin: '0 auto'}}>
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
        <h2>Order Confirmation</h2>
        <span style={{color: '#6b7280'}}>ID: {id}</span>
      </div>
      
      <p style={{fontSize: '1.25rem', textAlign: 'center', marginTop: '1rem'}}>
        Your order is currently <span style={{fontWeight: 'bold', color: '#3b82f6'}}>{status}</span>
      </p>

      <StatusTracker status={status} estimatedMins={estimatedMins} />

      {status === 'Ready' && (
        <div style={{marginTop: '2rem', textAlign: 'center', backgroundColor: '#ecfdf5', color: '#047857', padding: '1.5rem', borderRadius: '8px'}}>
          <h2 style={{margin: 0}}>Your order is ready for pickup!</h2>
          <p>Please present your student ID and Order ID at the counter.</p>
        </div>
      )}

      {status === 'Delivered' && (
        <div style={{marginTop: '2rem', textAlign: 'center'}}>
          <h3>Enjoy your meal!</h3>
          <Link to="/menu">Order Again</Link>
        </div>
      )}
    </div>
  );
};

export default OrderStatusPage;
