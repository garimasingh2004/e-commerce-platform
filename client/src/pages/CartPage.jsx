import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { updateItem, clearCart } from '../store/slices/cartSlice';
import { toast } from 'react-toastify';

export default function CartPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { items, loading } = useSelector(s => s.cart);

  const total = items.reduce((sum, i) => sum + (i.product?.price || 0) * i.quantity, 0);

  const handleQty = (productId, quantity) => {
    dispatch(updateItem({ productId, quantity }));
  };

  const handleRemove = (productId) => {
    dispatch(updateItem({ productId, quantity: 0 }));
    toast.info('Item removed');
  };

  if (!items.length) return (
    <div style={{ textAlign: 'center', padding: 80 }}>
      <p style={{ fontSize: 20, color: '#6b7280', marginBottom: 20 }}>Your cart is empty.</p>
      <Link to="/products" className="btn btn-primary">Start Shopping</Link>
    </div>
  );

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 24 }}>
      <div>
        <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 20 }}>Shopping Cart</h1>
        {items.map(item => {
          const p = item.product;
          if (!p) return null;
          return (
            <div key={item._id} className="card" style={{ display: 'flex', gap: 16, marginBottom: 12, padding: 16 }}>
              <img src={p.images?.[0] || 'https://placehold.co/100x100'} alt={p.name}
                style={{ width: 90, height: 90, objectFit: 'cover', borderRadius: 8 }} />
              <div style={{ flex: 1 }}>
                <Link to={`/products/${p._id}`} style={{ fontWeight: 600, textDecoration: 'none', color: 'inherit' }}>
                  {p.name}
                </Link>
                <p style={{ color: '#2563eb', fontWeight: 700, marginTop: 4 }}>${p.price?.toFixed(2)}</p>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 8 }}>
                  <select className="form-control" style={{ width: 70 }} value={item.quantity}
                    onChange={e => handleQty(p._id, +e.target.value)}>
                    {Array.from({ length: Math.min(p.stock || 10, 10) }, (_, i) => (
                      <option key={i + 1} value={i + 1}>{i + 1}</option>
                    ))}
                  </select>
                  <button onClick={() => handleRemove(p._id)} className="btn btn-outline"
                    style={{ color: '#dc2626', padding: '4px 12px', fontSize: 13 }}>Remove</button>
                </div>
              </div>
              <div style={{ fontWeight: 700, fontSize: 16 }}>
                ${(p.price * item.quantity).toFixed(2)}
              </div>
            </div>
          );
        })}
        <button onClick={() => dispatch(clearCart())} className="btn btn-outline" style={{ marginTop: 8 }}>
          Clear Cart
        </button>
      </div>

      <div className="card" style={{ alignSelf: 'start', position: 'sticky', top: 20 }}>
        <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 16 }}>Order Summary</h2>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
          <span>Subtotal ({items.reduce((s, i) => s + i.quantity, 0)} items)</span>
          <span>${total.toFixed(2)}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, color: '#6b7280' }}>
          <span>Shipping</span><span>Free</span>
        </div>
        <div style={{ borderTop: '1px solid #e5e7eb', paddingTop: 12, marginTop: 12,
          display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: 18 }}>
          <span>Total</span><span>${total.toFixed(2)}</span>
        </div>
        <button className="btn btn-primary" style={{ width: '100%', marginTop: 20, padding: '12px' }}
          onClick={() => navigate('/checkout')} disabled={loading}>
          Proceed to Checkout
        </button>
      </div>
    </div>
  );
}
