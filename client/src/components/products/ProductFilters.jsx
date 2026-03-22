import React from 'react';

export default function ProductFilters({ filters, setFilters, categories }) {
  const update = (key, val) => setFilters(f => ({ ...f, [key]: val, page: 1 }));
  return (
    <div className="card" style={{ marginBottom: 20 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'flex-end' }}>
        <div className="form-group" style={{ marginBottom: 0, minWidth: 180 }}>
          <label>Search</label>
          <input className="form-control" placeholder="Search products…" value={filters.search || ''}
            onChange={e => update('search', e.target.value)} />
        </div>
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label>Category</label>
          <select className="form-control" value={filters.category || ''} onChange={e => update('category', e.target.value)}>
            <option value="">All</option>
            {categories.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label>Min $</label>
          <input className="form-control" type="number" style={{ width: 90 }} value={filters.minPrice || ''}
            onChange={e => update('minPrice', e.target.value)} />
        </div>
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label>Max $</label>
          <input className="form-control" type="number" style={{ width: 90 }} value={filters.maxPrice || ''}
            onChange={e => update('maxPrice', e.target.value)} />
        </div>
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label>Sort</label>
          <select className="form-control" value={filters.sort || ''} onChange={e => update('sort', e.target.value)}>
            <option value="">Newest</option>
            <option value="price-asc">Price: Low → High</option>
            <option value="price-desc">Price: High → Low</option>
            <option value="rating">Top Rated</option>
          </select>
        </div>
        <button className="btn btn-outline" onClick={() => setFilters({ page: 1 })}>Clear</button>
      </div>
    </div>
  );
}
