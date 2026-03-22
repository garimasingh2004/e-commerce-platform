import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProducts, fetchCategories } from '../store/slices/productSlice';
import ProductCard from '../components/products/ProductCard';
import Recommendations from '../components/recommendations/Recommendations';

export default function HomePage() {
  const dispatch = useDispatch();
  const { items, categories, loading } = useSelector(s => s.products);

  useEffect(() => {
    dispatch(fetchProducts({ limit: 8, sort: 'newest' }));
    dispatch(fetchCategories());
  }, [dispatch]);

  return (
    <div>
      {/* Hero */}
      <div style={{ background: 'linear-gradient(135deg,#1d4ed8,#7c3aed)', borderRadius: 16,
        padding: '60px 40px', marginBottom: 48, color: '#fff', textAlign: 'center' }}>
        <h1 style={{ fontSize: 40, fontWeight: 800, marginBottom: 12 }}>Shop Smarter with AI</h1>
        <p style={{ fontSize: 18, opacity: 0.85, marginBottom: 28 }}>Personalized product recommendations just for you</p>
        <Link to="/products" className="btn" style={{ background: '#fff', color: '#1d4ed8', fontWeight: 600, fontSize: 16, padding: '12px 32px' }}>
          Browse Products
        </Link>
      </div>

      {/* Categories */}
      {categories.length > 0 && (
        <section style={{ marginBottom: 48 }}>
          <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 16 }}>Shop by Category</h2>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            {categories.map(cat => (
              <Link key={cat} to={`/products?category=${cat}`}
                style={{ padding: '8px 20px', background: '#fff', border: '1px solid #e5e7eb',
                  borderRadius: 100, textDecoration: 'none', color: '#374151', fontWeight: 500, fontSize: 14 }}>
                {cat}
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Latest products */}
      <section>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h2 style={{ fontSize: 20, fontWeight: 700 }}>Latest Products</h2>
          <Link to="/products" style={{ color: '#2563eb', textDecoration: 'none', fontSize: 14 }}>View all →</Link>
        </div>
        {loading ? <div className="loading">Loading…</div> : (
          <div className="product-grid">
            {items.map(p => <ProductCard key={p._id} product={p} />)}
          </div>
        )}
      </section>

      <Recommendations />
    </div>
  );
}
