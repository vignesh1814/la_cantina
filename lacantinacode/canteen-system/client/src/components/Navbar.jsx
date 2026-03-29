import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useCart } from '../hooks/useCart';

const Navbar = () => {
  const { user, logout } = useAuth();
  const { cartCount } = useCart();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-emerald-500 rounded-lg flex flex-shrink-0 items-center justify-center text-white font-black text-xl leading-none">
              LC
            </div>
            <Link to="/" className="text-xl font-bold text-slate-800 tracking-tight transition-colors hover:text-emerald-600">
              LaCantina
            </Link>
          </div>
          
          <div className="flex items-center space-x-4">
            {!user ? (
              <>
                <Link to="/login" className="text-slate-600 font-medium hover:text-emerald-600 transition-colors">Log In</Link>
                <Link to="/register" className="bg-slate-800 text-white px-4 py-2 rounded-xl font-medium hover:bg-slate-700 transition-colors shadow-sm">Sign Up</Link>
              </>
            ) : (
              <div className="flex items-center space-x-4">
                <span className="text-slate-500 font-medium hidden sm:inline-block">Hey, <span className="text-slate-800">{user.name.split(' ')[0]}</span></span>
                
                {user.role === 'admin' && (
                  <Link to="/admin" className="text-slate-600 hover:text-emerald-600 font-medium transition-colors">Admin Panel</Link>
                )}
                
                {user.role === 'stall_owner' && (
                  <Link to="/owner" className="bg-emerald-50 text-emerald-700 px-3 py-1.5 rounded-lg border border-emerald-200 font-bold hover:bg-emerald-100 transition-colors">
                    Stall Dashboard
                  </Link>
                )}
                
                {user.role === 'student' && (
                  <Link to="/cart" className="relative p-2 text-slate-600 hover:text-emerald-600 transition-colors group">
                    <svg className="w-6 h-6 transition-transform group-hover:scale-110" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"></path></svg>
                    {cartCount > 0 && (
                      <span className="absolute top-0 right-0 bg-red-500 text-white text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full border-2 border-white shadow-sm transform -translate-y-1 translate-x-1">
                        {cartCount}
                      </span>
                    )}
                  </Link>
                )}
                
                <button 
                  onClick={handleLogout}
                  className="text-slate-400 hover:text-red-500 transition-colors p-2 rounded-full hover:bg-red-50"
                  aria-label="Logout"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path></svg>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
