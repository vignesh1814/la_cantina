import { useState, useEffect } from 'react';
import api from '../../services/api';
import AddItemModal from '../../components/AddItemModal';
import EditItemModal from '../../components/EditItemModal';

const AdminMenuPage = () => {
  const [menu, setMenu] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  const fetchMenu = async () => {
    const res = await api.get('/menu');
    setMenu(res.data);
  };

  useEffect(() => { fetchMenu(); }, []);

  const handleAdd = async (payload) => {
    try {
      await api.post('/admin/menu', payload);
      setShowAddModal(false);
      fetchMenu();
    } catch (err) {
      alert('Failed to add item');
    }
  };

  const handleEdit = async (id, payload) => {
    try {
      await api.put(`/admin/menu/${id}`, payload);
      setEditingItem(null);
      fetchMenu();
    } catch (err) {
      alert('Failed to update item');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this menu item?")) {
      try {
        await api.delete(`/admin/menu/${id}`);
        fetchMenu();
      } catch (err) {
        alert('Failed to delete item');
      }
    }
  };

  return (
    <div>
      <div style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
        <h2>Manage Menu</h2>
        <button onClick={() => setShowAddModal(true)}>+ Add New Item</button>
      </div>

      <div style={{marginTop: '2rem'}}>
        {menu.map(m => (
          <div key={m._id} className="card" style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
            <div>
              <h4 style={{margin: '0 0 0.5rem 0'}}>{m.name} <span style={{fontSize: '0.8rem', color: 'gray'}}>({m.category})</span></h4>
              <p style={{margin: 0}}>₹{m.price}</p>
            </div>
            <div style={{display: 'flex', gap: '0.5rem'}}>
              <span style={{padding: '0.5rem', borderRadius: '4px', backgroundColor: m.isAvailable ? '#ecfdf5' : '#fef2f2', color: m.isAvailable ? '#10b981' : '#ef4444'}}>
                {m.isAvailable ? 'Available' : 'Out of Stock'}
              </span>
              <button 
                onClick={() => setEditingItem(m)}
                style={{backgroundColor: '#3b82f6'}}
              >
                Edit
              </button>
              <button onClick={() => handleDelete(m._id)} style={{backgroundColor: '#ef4444'}}>Delete</button>
            </div>
          </div>
        ))}
      </div>

      {showAddModal && <AddItemModal onAdd={handleAdd} onClose={() => setShowAddModal(false)} />}
      {editingItem && <EditItemModal item={editingItem} onEdit={handleEdit} onClose={() => setEditingItem(null)} />}
    </div>
  );
};

export default AdminMenuPage;
