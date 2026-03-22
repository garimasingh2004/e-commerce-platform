import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

const statusColor = { pending:'warning', paid:'success', processing:'warning', shipped:'success', delivered:'success', cancelled:'danger' };

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/orders').then(r => setOrders(r.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading">Loading orders...</div>;
  if (!orders.length) return (
    <div style={{ textAlign: 'center', padding: 80 }}>
      <p style={{ fontSize: 20, color: '#6b7280', marginBottom: 20 }}>No orders yet.</p>
      <Link to="/products" className="btn btn-primary">Shop Now</Link>
    </div>
  );

  return (
    <div>
      <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 24 }}>My Orders</h1>
      {orders.map(order => (
        <div key={order._id} className="card" style={{ marginBottom: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <div>
              <p style={{ fontWeight: 600 }}>Order #{order._id.slice(-8).toUpperCase()}</p>
              <p style={{ fontSize: 13, color: '#6b7280' }}>{new Date(order.createdAt).toLocaleDateString()}</p>
            </div>
            <div style={{ textAlign: 'right' }}>
              <span className={`badge badge-${statusColor[order.status] || 'warning'}`} style={{ marginBottom: 4, display: 'block' }}>
                {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
              </span>
              <strong style={{ fontSize: 16 }}>${order.totalAmount?.toFixed(2)}</strong>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {order.items?.map((item, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#f9fafb',
                borderRadius: 8, padding: '6px 10px', fontSize: 13 }}>
                <img src={item.image || 'https://placehold.co/40x40'} alt={item.name}
                  style={{ width: 36, height: 36, objectFit: 'cover', borderRadius: 4 }} />
                <span>{item.name}</span>
                <span style={{ color: '#6b7280' }}>x{item.quantity}</span>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
