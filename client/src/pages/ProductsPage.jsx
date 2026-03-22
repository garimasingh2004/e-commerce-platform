import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProducts, fetchCategories } from '../store/slices/productSlice';
import ProductCard from '../components/products/ProductCard';
import ProductFilters from '../components/products/ProductFilters';

export default function ProductsPage() {
  const dispatch = useDispatch();
  const { items, pages, loading, categories } = useSelector(s => s.products);
  const [searchParams] = useSearchParams();
  const [filters, setFilters] = useState({ page: 1, category: searchParams.get('category') || '' });

  useEffect(() => { dispatch(fetchCategories()); }, [dispatch]);

  useEffect(() => {
    const clean = Object.fromEntries(Object.entries(filters).filter(([, v]) => v !== ''));
    dispatch(fetchProducts(clean));
  }, [filters, dispatch]);

  return (
    <div>
      <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 20 }}>All Products</h1>
      <ProductFilters filters={filters} setFilters={setFilters} categories={categories} />
      {loading ? <div className="loading">Loading...</div> : (
        <>
          <div className="product-grid">
            {items.map(p => <ProductCard key={p._id} product={p} />)}
          </div>
          {items.length === 0 && (
            <div style={{ textAlign: 'center', padding: 60, color: '#6b7280' }}>No products found.</div>
          )}
          {pages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 32 }}>
              {Array.from({ length: pages }, (_, i) => i + 1).map(p => (
                <button key={p} onClick={() => setFilters(f => ({ ...f, page: p }))}
                  className={filters.page === p ? 'btn btn-primary' : 'btn btn-outline'}
                  style={{ padding: '6px 14px' }}>{p}</button>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
