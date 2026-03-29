const OrderCard = ({ order, isAdmin, onStatusUpdate }) => {
  const statuses = ['Placed', 'Preparing', 'Ready', 'Delivered'];

  const handleStatusChange = (e) => {
    onStatusUpdate(order._id, e.target.value, order.estimatedMins);
  };

  const handleMinsChange = (e) => {
    onStatusUpdate(order._id, order.status, Number(e.target.value));
  };

  return (
    <div className="card">
      <div style={{display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #e5e7eb', paddingBottom: '0.5rem', marginBottom: '1rem'}}>
        <div>
          <p style={{margin: 0, fontSize: '0.875rem', color: '#6b7280'}}>Order ID</p>
          <h4 style={{margin: 0}}>{order._id}</h4>
        </div>
        <div style={{textAlign: 'right'}}>
          <p style={{margin: 0, fontSize: '0.875rem', color: '#6b7280'}}>Total</p>
          <h4 style={{margin: 0}}>₹{order.totalPrice}</h4>
        </div>
      </div>
      
      {isAdmin && order.userId && (
        <p style={{margin: '0 0 1rem 0'}}><b>Student:</b> {order.userId.name} ({order.userId.email})</p>
      )}

      <ul style={{paddingLeft: '1.25rem', margin: '0 0 1rem 0'}}>
        {order.items.map((i, idx) => (
          <li key={idx}>{i.name} (x{i.qty})</li>
        ))}
      </ul>

      {isAdmin ? (
        <div style={{display: 'flex', gap: '1rem', background: '#f9fafb', padding: '1rem', borderRadius: '4px'}}>
          <div style={{flex: 1}}>
            <label>Status:</label>
            <select value={order.status} onChange={handleStatusChange} style={{marginBottom: 0}}>
              {statuses.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div style={{flex: 1}}>
            <label>Est Mins:</label>
            <input 
              type="number" min="0" value={order.estimatedMins || ''} 
              onChange={handleMinsChange} 
              style={{marginBottom: 0}} 
              disabled={order.status !== 'Preparing'}
            />
          </div>
        </div>
      ) : (
        <p><b>Status:</b> <span style={{color: '#3b82f6'}}>{order.status}</span></p>
      )}
    </div>
  );
};

export default OrderCard;
