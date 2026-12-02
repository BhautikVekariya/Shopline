import { useEffect, useState } from 'react';
import api from '../api.js';
import { useApp } from '../App.jsx';

export default function Orders() {
  const { user } = useApp();
  const [orders, setOrders] = useState([]);
  const [stats, setStats] = useState(null);
  const load = () => api.get('/orders').then((r) => setOrders(r.data));
  useEffect(() => { load(); if (user.role === 'admin') api.get('/orders/stats').then((r) => setStats(r.data)); }, [user]);
  const status = async (id, s) => { await api.put(`/orders/${id}/status`, { status: s }); load(); };
  const title = { user: 'My orders', sales: 'Orders with your products', admin: 'All orders' }[user.role];

  return (
    <>
      <h2>{title}</h2>
      {stats && <div className="stats">
        <div><small>Total sales</small><b>₹{stats.totalSales}</b></div><div><small>Orders</small><b>{stats.totalOrders}</b></div>
        <div><small>Users</small><b>{stats.users}</b></div><div><small>Products</small><b>{stats.products}</b></div></div>}
      {!orders.length && <p className="muted">No orders yet.</p>}
      {orders.map((o) => (
        <div className="card order" key={o._id}>
          <div className="row"><span><b>#{o._id.slice(-6)}</b> · {new Date(o.createdAt).toLocaleDateString()}{user.role !== 'user' && <> · {o.user?.name}</>}</span>
            {user.role === 'admin' ? <select value={o.status} onChange={(e) => status(o._id, e.target.value)}><option>paid</option><option>shipped</option><option>delivered</option></select> : <em className="role user">{o.status}</em>}</div>
          {o.items.map((i) => <div className="row sub" key={i.product + i.name}><span>{i.name} × {i.qty}</span><span>₹{i.price * i.qty}</span></div>)}
          <div className="row"><b>Total</b><b>₹{o.total}</b></div>
        </div>
      ))}
    </>
  );
}
