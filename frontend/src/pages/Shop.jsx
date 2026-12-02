import { useEffect, useState } from 'react';
import api from '../api.js';
import { useApp } from '../App.jsx';

export const Card = ({ p }) => {
  const { user, wish, addToCart, toggleWish } = useApp();
  const liked = wish.some((w) => w._id === p._id);
  const canBuy = !user || user.role === 'user';
  return (
    <div className="prod">
      <div className="img" style={{ backgroundImage: `url(${p.image})` }}>
        {canBuy && <button className={'heart' + (liked ? ' on' : '')} onClick={() => toggleWish(p._id)} title="Wishlist">♥</button>}
      </div>
      <div className="info">
        <small>{p.category}</small>
        <h3>{p.name}</h3>
        <div className="row"><b>₹{p.price}</b>{canBuy && <button className="btn sm" onClick={() => addToCart(p._id)}>Add to cart</button>}</div>
      </div>
    </div>
  );
};

export default function Shop() {
  const [items, setItems] = useState([]);
  const [cats, setCats] = useState([]);
  const [f, setF] = useState({ q: '', category: '', minPrice: '', maxPrice: '' });
  useEffect(() => { api.get('/products/categories').then((r) => setCats(r.data)); }, []);
  useEffect(() => {
    const t = setTimeout(() => api.get('/products', { params: f }).then((r) => setItems(r.data)), 250);
    return () => clearTimeout(t);
  }, [f]);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  return (
    <>
      <section className="hero">
        <h1>Good things, shipped fast.</h1>
        <p>Browse curated products from verified sellers. Pay securely with Razorpay.</p>
        <div className="chips"><span>Verified sellers</span><span>Secure payments</span><span>Live order tracking</span></div>
      </section>
      <div className="filters">
        <input placeholder="Search products…" value={f.q} onChange={set('q')} />
        <select value={f.category} onChange={set('category')}><option value="">All categories</option>{cats.map((c) => <option key={c}>{c}</option>)}</select>
        <input type="number" placeholder="Min ₹" value={f.minPrice} onChange={set('minPrice')} />
        <input type="number" placeholder="Max ₹" value={f.maxPrice} onChange={set('maxPrice')} />
      </div>
      {items.length ? <div className="grid">{items.map((p) => <Card key={p._id} p={p} />)}</div> : <p className="center muted">No products match these filters.</p>}
    </>
  );
}
