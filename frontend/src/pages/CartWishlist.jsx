import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api, { errMsg } from '../api.js';
import { useApp } from '../App.jsx';
import { Card } from './Shop.jsx';

export function Wishlist() {
  const { wish } = useApp();
  return <><h2>Wishlist</h2>{wish.length ? <div className="grid">{wish.map((p) => <Card key={p._id} p={p} />)}</div> : <p className="muted">Nothing saved yet. Tap ♥ on a product.</p>}</>;
}

export function Cart() {
  const { cart, setQty, removeItem, reload, say, user } = useApp();
  const [busy, setBusy] = useState(false);
  const nav = useNavigate();
  const total = cart.reduce((s, i) => s + i.product.price * i.qty, 0);

  const pay = async () => {
    setBusy(true);
    try {
      const { data: o } = await api.post('/orders/pay/create');
      const rz = new window.Razorpay({
        key: o.keyId, amount: o.amount, currency: o.currency, order_id: o.orderId, name: 'Shopline', description: 'Order payment',
        prefill: { name: user.name, email: user.email }, theme: { color: '#1f3a5f' },
        handler: async (resp) => {
          try { await api.post('/orders/pay/verify', resp); await reload(); say('Payment verified. Order placed!'); nav('/orders'); }
          catch (e) { say(errMsg(e)); }
        },
        modal: { ondismiss: () => setBusy(false) },
      });
      rz.on('payment.failed', () => { say('Payment failed'); setBusy(false); });
      rz.open();
    } catch (e) { say(errMsg(e)); setBusy(false); }
  };

  if (!cart.length) return <><h2>Cart</h2><p className="muted">Your cart is empty.</p></>;
  return (
    <>
      <h2>Cart</h2>
      <div className="card">
        {cart.map(({ product: p, qty }) => (
          <div className="line" key={p._id}>
            <div className="thumb" style={{ backgroundImage: `url(${p.image})` }} />
            <div className="grow"><b>{p.name}</b><br /><small>₹{p.price}</small></div>
            <div className="qty"><button onClick={() => qty > 1 ? setQty(p._id, qty - 1) : removeItem(p._id)}>−</button><span>{qty}</span><button onClick={() => setQty(p._id, qty + 1)}>+</button></div>
            <b className="amt">₹{p.price * qty}</b>
            <button className="link" onClick={() => removeItem(p._id)}>Remove</button>
          </div>
        ))}
        <div className="line total"><span className="grow">Total</span><b>₹{total}</b></div>
        <button className="btn" disabled={busy} onClick={pay}>{busy ? 'Opening Razorpay…' : 'Pay with Razorpay'}</button>
        <p className="muted">Test mode card: 4111 1111 1111 1111, any future expiry, any CVV, OTP 1234 if asked.</p>
      </div>
    </>
  );
}
