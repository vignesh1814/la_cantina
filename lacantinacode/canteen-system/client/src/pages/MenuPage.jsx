import { useState, useEffect } from 'react';
import api from '../services/api';
import FoodCard from '../components/FoodCard';

const MenuPage = () => {
  const [menu, setMenu] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMenu = async () => {
      try {
        const res = await api.get('/menu');
        setMenu(res.data);
      } catch (err) {
        console.error('Failed to fetch menu');
      } finally {
        setLoading(false);
      }
    };
    fetchMenu();
  }, []);

  if (loading) return <div>Loading menu...</div>;

  return (
    <div>
      <h2>Canteen Menu</h2>
      <div className="grid">
        {menu.map(item => (
          <FoodCard key={item._id} item={item} />
        ))}
      </div>
    </div>
  );
};

export default MenuPage;
