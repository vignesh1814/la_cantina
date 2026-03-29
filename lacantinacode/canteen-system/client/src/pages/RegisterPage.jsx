import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';

const RegisterPage = () => {
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const { register } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await register(formData.name, formData.email, formData.password);
    } catch (err) {
      setError(err);
    }
  };

  return (
    <div style={{maxWidth: '400px', margin: '2rem auto'}}>
      <div className="card">
        <h2>Register</h2>
        {error && <div className="error">{error}</div>}
        <form onSubmit={handleSubmit}>
          <input 
            type="text" placeholder="Name" required 
            value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} 
          />
          <input 
            type="email" placeholder="Email" required 
            value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} 
          />
          <input 
            type="password" placeholder="Password (min 8 chars, 1 uppercase, 1 number)" required 
            value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} 
          />
          <button type="submit" style={{width: '100%'}}>Register</button>
        </form>
        <p style={{textAlign: 'center', marginTop: '1rem'}}>
          Already have an account? <Link to="/login">Login here</Link>
        </p>
      </div>
    </div>
  );
};

export default RegisterPage;
