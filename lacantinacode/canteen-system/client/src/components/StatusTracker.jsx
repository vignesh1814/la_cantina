const StatusTracker = ({ status, estimatedMins }) => {
  const statuses = ['Placed', 'Preparing', 'Ready', 'Delivered'];
  const currentIndex = statuses.indexOf(status);

  return (
    <div style={{marginTop: '2rem', padding: '1.5rem', background: 'white', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)'}}>
      <h3 style={{marginTop: 0}}>Order Protocol</h3>
      
      <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', position: 'relative'}}>
        {statuses.map((step, idx) => (
          <div key={idx} style={{
            textAlign: 'center', 
            fontWeight: idx <= currentIndex ? 'bold' : 'normal',
            color: idx <= currentIndex ? '#3b82f6' : '#9ca3af'
          }}>
            <div style={{
              width: '30px', height: '30px', borderRadius: '50%', margin: '0 auto 0.5rem',
              backgroundColor: idx <= currentIndex ? '#3b82f6' : '#e5e7eb',
              color: idx <= currentIndex ? 'white' : 'transparent',
              display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}>✓</div>
            {step}
          </div>
        ))}
      </div>

      {status === 'Preparing' && estimatedMins > 0 && (
        <p style={{textAlign: 'center', backgroundColor: '#eff6ff', color: '#1d4ed8', padding: '0.5rem', borderRadius: '4px'}}>
          Estimated Ready Time: <b>{estimatedMins} mins</b>
        </p>
      )}
    </div>
  );
};

export default StatusTracker;
