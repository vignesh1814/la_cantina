import { useState } from 'react';

const AddItemModal = ({ onAdd, onClose }) => {
  const [formData, setFormData] = useState({ name: '', price: '', category: 'Meals', isAvailable: true });

  const handleSubmit = (e) => {
    e.preventDefault();
    onAdd({ ...formData, price: Number(formData.price) });
  };

  return (
    <div style={{position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
      <div className="card" style={{width: '400px'}}>
        <h3>Add New Item</h3>
        <form onSubmit={handleSubmit} style={{display: 'flex', flexDirection: 'column', gap: '1rem'}}>
          <input type="text" placeholder="Name" required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
          <input type="number" min="0" placeholder="Price" required value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})} />
          <select value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})}>
            <option>Meals</option><option>Snacks</option><option>Beverages</option>
          </select>
          <label style={{display: 'flex', alignItems: 'center', gap: '0.5rem'}}>
            <input type="checkbox" checked={formData.isAvailable} onChange={e => setFormData({...formData, isAvailable: e.target.checked})} style={{width: 'auto', marginBottom: 0}} />
            Available
          </label>
          <div style={{display: 'flex', gap: '1rem'}}>
            <button type="submit" style={{flex: 1}}>Add Item</button>
            <button type="button" onClick={onClose} style={{flex: 1, backgroundColor: '#9ca3af'}}>Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddItemModal;
