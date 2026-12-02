import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { Link, NavLink, Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import api, { errMsg } from './api.js';
import { Login, Register } from './pages/Auth.jsx';
import Shop from './pages/Shop.jsx';
import { Cart, Wishlist } from './pages/CartWishlist.jsx';
import Orders from './pages/Orders.jsx';
import { Manage, Users } from './pages/Admin.jsx';

const Ctx = createContext();
export const useApp = () => useContext(Ctx);

export default function App() {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);
  const [cart, setCart] = useState([]);
  const [wish, setWish] = useState([]);
  const [toast, setToast] = useState('');
  const nav = useNavigate();

  const say = (m) => { setToast(m); setTimeout(() => setToast(''), 2500); };
  const loadShop = useCallback(async () => {
    try { const [c, w] = await Promise.all([api.get('/cart'), api.get('/wishlist')]); setCart(c.data); setWish(w.data); } catch {}
  }, []);

  useEffect(() => {
    if (!localStorage.getItem('token')) return setReady(true);
    api.get('/auth/me').then((r) => setUser(r.data.user)).catch(() => localStorage.removeItem('token')).finally(() => setReady(true));
  }, []);
  useEffect(() => { user?.role === 'user' ? loadShop() : (setCart([]), setWish([])); }, [user, loadShop]);

  const login = (token, u) => { localStorage.setItem('token', token); setUser(u); nav('/'); };
  const logout = () => { localStorage.removeItem('token'); setUser(null); nav('/'); };
  const act = async (fn) => { try { await fn(); } catch (e) { say(errMsg(e)); } };
  const needLogin = () => { say('Login as a user to continue'); nav('/login'); };

  const addToCart = (id) => act(async () => { if (!user) return needLogin(); setCart((await api.post('/cart', { productId: id })).data); say('Added to cart'); });
  const toggleWish = (id) => act(async () => {
    if (!user) return needLogin();
    const has = wish.some((p) => p._id === id);
    setWish((await (has ? api.delete('/wishlist/' + id) : api.post('/wishlist/' + id))).data);
  });
  const setQty = (id, qty) => act(async () => setCart((await api.put('/cart/' + id, { qty })).data));
  const removeItem = (id) => act(async () => setCart((await api.delete('/cart/' + id)).data));

  if (!ready) return <p className="center">Loading…</p>;
  const count = cart.reduce((s, i) => s + i.qty, 0);
  const staff = user && ['admin', 'sales'].includes(user.role);
  const ctx = { user, login, say, cart, wish, count, addToCart, toggleWish, setQty, removeItem, reload: loadShop };

  return (
    <Ctx.Provider value={ctx}>
      <header className="nav">
        <Link to="/" className="logo">Shopline</Link>
        <nav>
          <NavLink to="/">Shop</NavLink>
          {user?.role === 'user' && <NavLink to="/wishlist">Wishlist ({wish.length})</NavLink>}
          {user?.role === 'user' && <NavLink to="/cart">Cart <b className="badge">{count}</b></NavLink>}
          {user && <NavLink to="/orders">{user.role === 'user' ? 'My orders' : 'Orders'}</NavLink>}
          {staff && <NavLink to="/manage">Add Product</NavLink>}
          {user?.role === 'admin' && <NavLink to="/users">Users</NavLink>}
        </nav>
        <div className="who">
          {user ? <><span>{user.name} <em className={'role ' + user.role}>{user.role}</em></span><button onClick={logout}>Logout</button></>
            : <><Link to="/login">Login</Link><Link to="/register" className="btn">Sign up</Link></>}
        </div>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<Shop />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/cart" element={user?.role === 'user' ? <Cart /> : <Navigate to="/login" />} />
          <Route path="/wishlist" element={user?.role === 'user' ? <Wishlist /> : <Navigate to="/login" />} />
          <Route path="/orders" element={user ? <Orders /> : <Navigate to="/login" />} />
          <Route path="/manage" element={staff ? <Manage /> : <Navigate to="/" />} />
          <Route path="/users" element={user?.role === 'admin' ? <Users /> : <Navigate to="/" />} />
        </Routes>
      </main>
      {toast && <div className="toast">{toast}</div>}
    </Ctx.Provider>
  );
}
