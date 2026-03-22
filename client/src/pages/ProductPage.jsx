import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProduct } from '../store/slices/productSlice';
import { addToCart } from '../store/slices/cartSlice';
import StarRating from '../components/products/StarRating';
import api from '../services/api';
import { toast } from 'react-toastify';

export default function ProductPage() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const { current: product, loading } = useSelector(s => s.products);
  const { user } = useSelector(s => s.auth);
  const [qty, setQty] = useState(1);
  const [review, setReview] = useState({ rating: 5, comment: '' });
  const [imgIdx, setImgIdx] = useState(0);

  useEffect(() => { dispatch(fetchProduct(id)); }, [id, dispatch]);

  if (loading || !product) return <div className="loading">Loading...</div>;

  const handleAdd = async () => {
    try {
      await dispatch(addToCart({ productId: product._id, quantity: qty })).unwrap();
      toast.success('Added to cart!');
    } catch (err) { toast.error(err || 'Failed'); }
  };

  const handleReview = async e => {
    e.preventDefault();
    try {
      await api.post(`/products/${id}/reviews`, review);
      toast.success('Review submitted!');
      dispatch(fetchProduct(id));
      setReview({ rating: 5, comment: '' });
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 40, marginBottom: 48 }}>
        {/* Images */}
        <div>
          <img src={product.images?.[imgIdx] || 'https://placehold.co/600x500?text=No+Image'}
            alt={product.name} style={{ width: '100%', borderRadius: 12, objectFit: 'cover', maxHeight: 420 }} />
          {product.images?.length > 1 && (
            <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
              {product.images.map((img, i) => (
                <img key={i} src={img} alt="" onClick={() => setImgIdx(i)}
                  style={{ width: 72, height: 72, objectFit: 'cover', borderRadius: 8, cursor: 'pointer',
                    border: imgIdx === i ? '2px solid #2563eb' : '2px solid transparent' }} />
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div>
          <p style={{ color: '#6b7280', fontSize: 14, marginBottom: 8 }}>{product.category}</p>
          <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 12 }}>{product.name}</h1>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
            <StarRating value={Math.round(product.ratings || 0)} readonly />
            <span style={{ color: '#6b7280', fontSize: 14 }}>({product.numReviews} reviews)</span>
          </div>
          <p style={{ fontSize: 32, fontWeight: 800, color: '#2563eb', marginBottom: 16 }}>${product.price?.toFixed(2)}</p>
          <p style={{ color: '#374151', lineHeight: 1.7, marginBottom: 24 }}>{product.description}</p>
          <p style={{ marginBottom: 20, fontSize: 14 }}>
            Stock: <strong style={{ color: product.stock > 0 ? '#16a34a' : '#dc2626' }}>
              {product.stock > 0 ? `${product.stock} available` : 'Out of stock'}
            </strong>
          </p>
          {product.stock > 0 && (
            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              <select className="form-control" style={{ width: 80 }} value={qty} onChange={e => setQty(+e.target.value)}>
                {Array.from({ length: Math.min(product.stock, 10) }, (_, i) => (
                  <option key={i + 1} value={i + 1}>{i + 1}</option>
                ))}
              </select>
              <button className="btn btn-primary" style={{ flex: 1 }} onClick={handleAdd}>Add to Cart</button>
            </div>
          )}
        </div>
      </div>

      {/* Reviews */}
      <div className="card" style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 20 }}>Customer Reviews</h2>
        {product.reviews?.length === 0 && <p style={{ color: '#6b7280' }}>No reviews yet.</p>}
        {product.reviews?.map((r, i) => (
          <div key={i} style={{ borderBottom: '1px solid #f3f4f6', paddingBottom: 16, marginBottom: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
              <strong>{r.name}</strong>
              <span style={{ color: '#f59e0b' }}>{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</span>
            </div>
            <p style={{ color: '#374151', fontSize: 14 }}>{r.comment}</p>
          </div>
        ))}
      </div>

      {user && (
        <div className="card">
          <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 16 }}>Write a Review</h3>
          <form onSubmit={handleReview}>
            <div className="form-group">
              <label>Rating</label>
              <StarRating value={review.rating} onChange={v => setReview(r => ({ ...r, rating: v }))} />
            </div>
            <div className="form-group">
              <label>Comment</label>
              <textarea className="form-control" rows={4} value={review.comment}
                onChange={e => setReview(r => ({ ...r, comment: e.target.value }))} />
            </div>
            <button className="btn btn-primary" type="submit">Submit Review</button>
          </form>
        </div>
      )}
    </div>
  );
}
