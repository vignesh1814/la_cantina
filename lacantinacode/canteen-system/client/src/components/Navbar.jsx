import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const { cartCount } = useCart();

  return (
    <nav>
      <div>
        <Link to="/menu" style={{fontSize: '1.25rem'}}>College Canteen</Link>
      </div>
      <div>
        {!user ? (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </>
        ) : (
          <>
            <span style={{marginRight: '1rem'}}>Hello, {user.name}</span>
            {user.role === 'admin' ? (
              <Link to="/admin">Dashboard</Link>
            ) : (
              <Link to="/cart">Cart ({cartCount})</Link>
            )}
            <button onClick={logout}>Logout</button>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
