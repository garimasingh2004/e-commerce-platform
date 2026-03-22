import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { fetchMe } from './store/slices/authSlice';
import { fetchCart } from './store/slices/cartSlice';

import Navbar        from './components/Navbar';
import HomePage      from './pages/HomePage';
import ProductsPage  from './pages/ProductsPage';
import ProductPage   from './pages/ProductPage';
import CartPage      from './pages/CartPage';
import CheckoutPage  from './pages/CheckoutPage';
import OrdersPage    from './pages/OrdersPage';
import LoginPage     from './pages/LoginPage';
import RegisterPage  from './pages/RegisterPage';
import AdminPage     from './pages/AdminPage';

const PrivateRoute = ({ children }) => {
  const { user, initialized } = useSelector((s) => s.auth);
  if (!initialized) return <div className="loading">Loading…</div>;
  return user ? children : <Navigate to="/login" replace />;
};

const AdminRoute = ({ children }) => {
  const { user, initialized } = useSelector((s) => s.auth);
  if (!initialized) return <div className="loading">Loading…</div>;
  return user?.role === 'admin' ? children : <Navigate to="/" replace />;
};

export default function App() {
  const dispatch = useDispatch();
  const { user } = useSelector((s) => s.auth);

  useEffect(() => {
    if (localStorage.getItem('accessToken')) dispatch(fetchMe());
  }, [dispatch]);

  useEffect(() => {
    if (user) dispatch(fetchCart());
  }, [user, dispatch]);

  return (
    <BrowserRouter>
      <Navbar />
      <main>
        <Routes>
          <Route path="/"           element={<HomePage />} />
          <Route path="/products"   element={<ProductsPage />} />
          <Route path="/products/:id" element={<ProductPage />} />
          <Route path="/login"      element={<LoginPage />} />
          <Route path="/register"   element={<RegisterPage />} />
          <Route path="/cart"       element={<PrivateRoute><CartPage /></PrivateRoute>} />
          <Route path="/checkout"   element={<PrivateRoute><CheckoutPage /></PrivateRoute>} />
          <Route path="/orders"     element={<PrivateRoute><OrdersPage /></PrivateRoute>} />
          <Route path="/admin"      element={<AdminRoute><AdminPage /></AdminRoute>} />
        </Routes>
      </main>
      <ToastContainer position="top-right" autoClose={3000} />
    </BrowserRouter>
  );
}
