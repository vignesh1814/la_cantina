import { useState, useEffect } from 'react';
import api from '../../services/api';

const AdminMenuPage = () => {
  const [menu, setMenu] = useState([]);
  const [formData, setFormData] = useState({ name: '', price: '', category: 'Meals', isAvailable: true });

  const fetchMenu = async () => {
    const res = await api.get('/menu');
    setMenu(res.data);
  };

  useEffect(() => { fetchMenu(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...formData, price: Number(formData.price) };
      await api.post('/admin/menu', payload);
      setFormData({ name: '', price: '', category: 'Meals', isAvailable: true });
      fetchMenu();
    } catch (err) {
      alert('Failed to add item');
    }
  };

  const handleToggle = async (id, currentState) => {
    await api.put(`/admin/menu/${id}`, { isAvailable: !currentState });
    fetchMenu();
  };

  return (
    <div>
      <h2>Manage Menu</h2>
      <div className="card">
        <h3>Add New Item</h3>
        <form onSubmit={handleSubmit} style={{display: 'flex', gap: '1rem', flexWrap: 'wrap'}}>
          <input type="text" placeholder="Name" required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} style={{flex: 1}} />
          <input type="number" min="0" placeholder="Price" required value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})} style={{width: '100px'}} />
          <select value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} style={{width: '150px'}}>
            <option>Meals</option><option>Snacks</option><option>Beverages</option>
          </select>
          <label style={{display: 'flex', alignItems: 'center', gap: '0.5rem'}}>
            <input type="checkbox" checked={formData.isAvailable} onChange={e => setFormData({...formData, isAvailable: e.target.checked})} style={{width: 'auto', marginBottom: 0}} />
            Available
          </label>
          <button type="submit">Add Item</button>
        </form>
      </div>

      <div style={{marginTop: '2rem'}}>
        {menu.map(m => (
          <div key={m._id} className="card" style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
            <div>
              <h4 style={{margin: '0 0 0.5rem 0'}}>{m.name} <span style={{fontSize: '0.8rem', color: 'gray'}}>({m.category})</span></h4>
              <p style={{margin: 0}}>₹{m.price}</p>
            </div>
            <button 
              onClick={() => handleToggle(m._id, m.isAvailable)}
              style={{backgroundColor: m.isAvailable ? '#10b981' : '#ef4444'}}
            >
              {m.isAvailable ? 'Available' : 'Out of Stock'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminMenuPage;
