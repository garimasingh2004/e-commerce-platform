import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { toast } from 'react-toastify';

const TABS = ['Dashboard', 'Products', 'Orders', 'Users'];
const statusColor = { pending:'warning', paid:'success', shipped:'success', delivered:'success', cancelled:'danger', processing:'warning' };

export default function AdminPage() {
  const [tab, setTab] = useState('Dashboard');
  const [stats, setStats] = useState(null);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [productForm, setProductForm] = useState({ name:'', description:'', price:'', category:'', stock:'', brand:'', images:'' });
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get('/admin/stats').then(r => setStats(r.data)).catch(() => {});
  }, []);

  useEffect(() => {
    if (tab === 'Products') api.get('/products?limit=50').then(r => setProducts(r.data.products));
    if (tab === 'Orders')   api.get('/admin/orders').then(r => setOrders(r.data.orders));
    if (tab === 'Users')    api.get('/admin/users').then(r => setUsers(r.data));
  }, [tab]);

  const handleProductSave = async e => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = { ...productForm, price: +productForm.price, stock: +productForm.stock,
        images: productForm.images ? productForm.images.split(',').map(s => s.trim()) : [] };
      if (editId) { await api.put(`/admin/products/${editId}`, payload); toast.success('Product updated'); }
      else        { await api.post('/admin/products', payload); toast.success('Product created'); }
      setProductForm({ name:'', description:'', price:'', category:'', stock:'', brand:'', images:'' });
      setEditId(null);
      api.get('/products?limit=50').then(r => setProducts(r.data.products));
    } catch (err) { toast.error(err.response?.data?.message || 'Error'); }
    finally { setLoading(false); }
  };

  const handleDeleteProduct = async id => {
    if (!window.confirm('Delete this product?')) return;
    await api.delete(`/admin/products/${id}`);
    setProducts(ps => ps.filter(p => p._id !== id));
    toast.success('Deleted');
  };

  const handleEditProduct = p => {
    setEditId(p._id);
    setProductForm({ name: p.name, description: p.description, price: p.price,
      category: p.category, stock: p.stock, brand: p.brand || '', images: p.images?.join(', ') || '' });
    window.scrollTo(0, 0);
  };

  const handleOrderStatus = async (id, status) => {
    await api.put(`/admin/orders/${id}/status`, { status });
    setOrders(os => os.map(o => o._id === id ? { ...o, status } : o));
    toast.success('Status updated');
  };

  const statCards = stats ? [
    { label: 'Total Revenue', value: `$${stats.totalRevenue?.toFixed(2)}`, color: '#2563eb' },
    { label: 'Total Orders',  value: stats.totalOrders, color: '#7c3aed' },
    { label: 'Customers',     value: stats.totalUsers, color: '#16a34a' },
    { label: 'Low Stock Items', value: stats.lowStock?.length, color: '#dc2626' },
  ] : [];

  return (
    <div>
      <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 24 }}>Admin Dashboard</h1>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 4, marginBottom: 28, borderBottom: '1px solid #e5e7eb' }}>
        {TABS.map(t => (
          <button key={t} onClick={() => setTab(t)}
            style={{ padding: '10px 20px', border: 'none', background: 'none', cursor: 'pointer',
              fontWeight: tab === t ? 700 : 400, borderBottom: tab === t ? '2px solid #2563eb' : '2px solid transparent',
              color: tab === t ? '#2563eb' : '#374151', fontSize: 15 }}>{t}</button>
        ))}
      </div>

      {/* Dashboard Tab */}
      {tab === 'Dashboard' && (
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 32 }}>
            {statCards.map(s => (
              <div key={s.label} className="card" style={{ textAlign: 'center' }}>
                <p style={{ fontSize: 13, color: '#6b7280', marginBottom: 8 }}>{s.label}</p>
                <p style={{ fontSize: 28, fontWeight: 800, color: s.color }}>{s.value}</p>
              </div>
            ))}
          </div>
          {stats?.lowStock?.length > 0 && (
            <div className="card">
              <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 12, color: '#dc2626' }}>Low Stock Alert</h3>
              {stats.lowStock.map(p => (
                <div key={p._id} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0',
                  borderBottom: '1px solid #f3f4f6' }}>
                  <span>{p.name}</span>
                  <span className="badge badge-danger">{p.stock} left</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Products Tab */}
      {tab === 'Products' && (
        <div>
          <div className="card" style={{ marginBottom: 24 }}>
            <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 16 }}>
              {editId ? 'Edit Product' : 'Add New Product'}
            </h2>
            <form onSubmit={handleProductSave} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              {[['name','Product Name'],['category','Category'],['brand','Brand'],['price','Price'],['stock','Stock']].map(([key, label]) => (
                <div className="form-group" key={key} style={{ marginBottom: 0 }}>
                  <label>{label}</label>
                  <input className="form-control" required={['name','category','price','stock'].includes(key)}
                    type={['price','stock'].includes(key) ? 'number' : 'text'}
                    value={productForm[key]} onChange={e => setProductForm(f => ({ ...f, [key]: e.target.value }))} />
                </div>
              ))}
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label>Image URLs (comma-separated)</label>
                <input className="form-control" value={productForm.images}
                  onChange={e => setProductForm(f => ({ ...f, images: e.target.value }))} />
              </div>
              <div className="form-group" style={{ gridColumn: '1 / -1', marginBottom: 0 }}>
                <label>Description</label>
                <textarea className="form-control" rows={3} required value={productForm.description}
                  onChange={e => setProductForm(f => ({ ...f, description: e.target.value }))} />
              </div>
              <div style={{ gridColumn: '1 / -1', display: 'flex', gap: 10 }}>
                <button className="btn btn-primary" type="submit" disabled={loading}>
                  {loading ? 'Saving...' : editId ? 'Update Product' : 'Create Product'}
                </button>
                {editId && <button type="button" className="btn btn-outline"
                  onClick={() => { setEditId(null); setProductForm({ name:'', description:'', price:'', category:'', stock:'', brand:'', images:'' }); }}>
                  Cancel
                </button>}
              </div>
            </form>
          </div>

          <div className="card">
            <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 16 }}>All Products ({products.length})</h2>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
              <thead>
                <tr style={{ borderBottom: '2px solid #f3f4f6', textAlign: 'left' }}>
                  {['Name','Category','Price','Stock','Actions'].map(h => (
                    <th key={h} style={{ padding: '8px 12px', color: '#6b7280', fontWeight: 600 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {products.map(p => (
                  <tr key={p._id} style={{ borderBottom: '1px solid #f3f4f6' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 500 }}>{p.name}</td>
                    <td style={{ padding: '10px 12px', color: '#6b7280' }}>{p.category}</td>
                    <td style={{ padding: '10px 12px' }}>${p.price?.toFixed(2)}</td>
                    <td style={{ padding: '10px 12px' }}>
                      <span className={`badge badge-${p.stock <= 5 ? 'danger' : 'success'}`}>{p.stock}</span>
                    </td>
                    <td style={{ padding: '10px 12px' }}>
                      <button className="btn btn-outline" style={{ padding: '4px 10px', fontSize: 12, marginRight: 6 }}
                        onClick={() => handleEditProduct(p)}>Edit</button>
                      <button className="btn btn-danger" style={{ padding: '4px 10px', fontSize: 12 }}
                        onClick={() => handleDeleteProduct(p._id)}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Orders Tab */}
      {tab === 'Orders' && (
        <div className="card">
          <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 16 }}>All Orders ({orders.length})</h2>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #f3f4f6', textAlign: 'left' }}>
                {['Order ID','Customer','Amount','Status','Date','Update'].map(h => (
                  <th key={h} style={{ padding: '8px 12px', color: '#6b7280', fontWeight: 600 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {orders.map(o => (
                <tr key={o._id} style={{ borderBottom: '1px solid #f3f4f6' }}>
                  <td style={{ padding: '10px 12px', fontFamily: 'monospace', fontSize: 12 }}>#{o._id.slice(-8).toUpperCase()}</td>
                  <td style={{ padding: '10px 12px' }}>{o.user?.name}<br/><span style={{ fontSize: 12, color: '#6b7280' }}>{o.user?.email}</span></td>
                  <td style={{ padding: '10px 12px', fontWeight: 600 }}>${o.totalAmount?.toFixed(2)}</td>
                  <td style={{ padding: '10px 12px' }}>
                    <span className={`badge badge-${statusColor[o.status] || 'warning'}`}>
                      {o.status}
                    </span>
                  </td>
                  <td style={{ padding: '10px 12px', color: '#6b7280', fontSize: 13 }}>
                    {new Date(o.createdAt).toLocaleDateString()}
                  </td>
                  <td style={{ padding: '10px 12px' }}>
                    <select className="form-control" style={{ fontSize: 13, padding: '4px 8px' }}
                      value={o.status} onChange={e => handleOrderStatus(o._id, e.target.value)}>
                      {['pending','paid','processing','shipped','delivered','cancelled'].map(s => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Users Tab */}
      {tab === 'Users' && (
        <div className="card">
          <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 16 }}>All Users ({users.length})</h2>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #f3f4f6', textAlign: 'left' }}>
                {['Name','Email','Role','Joined'].map(h => (
                  <th key={h} style={{ padding: '8px 12px', color: '#6b7280', fontWeight: 600 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u._id} style={{ borderBottom: '1px solid #f3f4f6' }}>
                  <td style={{ padding: '10px 12px', fontWeight: 500 }}>{u.name}</td>
                  <td style={{ padding: '10px 12px', color: '#6b7280' }}>{u.email}</td>
                  <td style={{ padding: '10px 12px' }}>
                    <span className={`badge badge-${u.role === 'admin' ? 'danger' : 'success'}`}>{u.role}</span>
                  </td>
                  <td style={{ padding: '10px 12px', color: '#6b7280', fontSize: 13 }}>
                    {new Date(u.createdAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
