import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import api from '../../services/api';
import ProductCard from '../products/ProductCard';

export default function Recommendations() {
  const { user } = useSelector(s => s.auth);
  const [products, setProducts] = useState([]);

  useEffect(() => {
    if (!user) return;
    api.get('/recommendations?limit=4').then(r => setProducts(r.data)).catch(() => {});
  }, [user]);

  if (!user || !products.length) return null;

  return (
    <section style={{ marginTop: 48 }}>
      <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 16 }}>✨ Recommended for you</h2>
      <div className="product-grid">
        {products.map(p => <ProductCard key={p._id} product={p} />)}
      </div>
    </section>
  );
}
