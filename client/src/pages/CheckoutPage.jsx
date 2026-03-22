import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js';
import api from '../services/api';
import { clearCart } from '../store/slices/cartSlice';
import { toast } from 'react-toastify';

const stripePromise = loadStripe(process.env.REACT_APP_STRIPE_PUBLIC_KEY);

function CheckoutForm({ total, address, setAddress, onSuccess }) {
  const stripe = useStripe();
  const elements = useElements();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async e => {
    e.preventDefault();
    if (!stripe || !elements) return;
    if (!address.street || !address.city || !address.zip || !address.country) {
      toast.error('Please fill in all address fields'); return;
    }
    setLoading(true);
    const { error } = await stripe.confirmPayment({
      elements,
      confirmParams: { return_url: `${window.location.origin}/orders` },
      redirect: 'if_required',
    });
    if (error) { toast.error(error.message); setLoading(false); }
    else { onSuccess(); }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="card" style={{ marginBottom: 20 }}>
        <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 16 }}>Shipping Address</h2>
        {[['street','Street Address'],['city','City'],['state','State'],['zip','ZIP Code'],['country','Country']].map(([key, label]) => (
          <div className="form-group" key={key}>
            <label>{label}</label>
            <input className="form-control" value={address[key] || ''} required={['street','city','zip','country'].includes(key)}
              onChange={e => setAddress(a => ({ ...a, [key]: e.target.value }))} />
          </div>
        ))}
      </div>
      <div className="card" style={{ marginBottom: 20 }}>
        <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 16 }}>Payment Details</h2>
        <PaymentElement />
      </div>
      <button className="btn btn-primary" style={{ width: '100%', padding: 14, fontSize: 16 }}
        type="submit" disabled={!stripe || loading}>
        {loading ? 'Processing...' : `Pay $${total.toFixed(2)}`}
      </button>
    </form>
  );
}

export default function CheckoutPage() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { items } = useSelector(s => s.cart);
  const [clientSecret, setClientSecret] = useState('');
  const [address, setAddress] = useState({});
  const total = items.reduce((s, i) => s + (i.product?.price || 0) * i.quantity, 0);

  useEffect(() => {
    if (!items.length) { navigate('/cart'); return; }
    const stripeItems = items.map(i => ({ productId: i.product._id, quantity: i.quantity }));
    api.post('/payments/create-intent', { items: stripeItems })
      .then(r => setClientSecret(r.data.clientSecret))
      .catch(() => toast.error('Failed to initialize payment'));
  }, []);

  const handleSuccess = async () => {
    await api.post('/orders', { shippingAddress: address });
    dispatch(clearCart());
    toast.success('Order placed successfully!');
    navigate('/orders');
  };

  if (!clientSecret) return <div className="loading">Initializing payment...</div>;

  return (
    <div style={{ maxWidth: 600, margin: '0 auto' }}>
      <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 24 }}>Checkout</h1>
      <Elements stripe={stripePromise} options={{ clientSecret }}>
        <CheckoutForm total={total} address={address} setAddress={setAddress} onSuccess={handleSuccess} />
      </Elements>
    </div>
  );
}
