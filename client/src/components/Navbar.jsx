import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../store/slices/authSlice';

export default function Navbar() {
  const dispatch  = useDispatch();
  const navigate  = useNavigate();
  const { user }  = useSelector((s) => s.auth);
  const { items } = useSelector((s) => s.cart);
  const cartCount = items.reduce((sum, i) => sum + i.quantity, 0);

  const handleLogout = async () => {
    await dispatch(logout());
    navigate('/login');
  };

  return (
    <nav style={{ background: '#fff', borderBottom: '1px solid #e5e7eb', padding: '0 24px' }}>
      <div style={{ maxWidth: 1280, margin: '0 auto', display: 'flex', alignItems: 'center', height: 60, gap: 24 }}>
        <Link to="/" style={{ fontWeight: 700, fontSize: 20, color: '#2563eb', textDecoration: 'none' }}>ShopAI</Link>
        <Link to="/products" style={{ color: '#374151', textDecoration: 'none', fontSize: 14 }}>Products</Link>
        <div style={{ flex: 1 }} />
        {user ? (
          <>
            {user.role === 'admin' && (
              <Link to="/admin" style={{ color: '#374151', textDecoration: 'none', fontSize: 14 }}>Admin</Link>
            )}
            <Link to="/orders" style={{ color: '#374151', textDecoration: 'none', fontSize: 14 }}>Orders</Link>
            <Link to="/cart" style={{ position: 'relative', color: '#374151', textDecoration: 'none', fontSize: 14 }}>
              Cart {cartCount > 0 && (
                <span style={{ position: 'absolute', top: -8, right: -10, background: '#2563eb', color: '#fff',
                  borderRadius: '50%', width: 18, height: 18, fontSize: 11, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {cartCount}
                </span>
              )}
            </Link>
            <button onClick={handleLogout} className="btn btn-outline" style={{ padding: '6px 14px' }}>Logout</button>
          </>
        ) : (
          <>
            <Link to="/login"    className="btn btn-outline"  style={{ padding: '6px 14px', textDecoration: 'none' }}>Login</Link>
            <Link to="/register" className="btn btn-primary"  style={{ padding: '6px 14px', textDecoration: 'none' }}>Sign Up</Link>
          </>
        )}
      </div>
    </nav>
  );
}
