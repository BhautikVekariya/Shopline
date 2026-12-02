import { useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errMsg } from '../api.js';
import { useApp } from '../App.jsx';

function Form({ mode }) {
  const { login } = useApp();
  const [f, setF] = useState({ name: '', email: '', password: '' });
  const [err, setErr] = useState('');
  const reg = mode === 'register';
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault();
    try { const r = await api.post('/auth/' + mode, f); login(r.data.token, r.data.user); } catch (x) { setErr(errMsg(x)); }
  };
  const demo = (email, password) => setF({ ...f, email, password });
  return (
    <form className="card narrow" onSubmit={submit}>
      <h2>{reg ? 'Create account' : 'Welcome back'}</h2>
      {reg && <input placeholder="Name" value={f.name} onChange={set('name')} required />}
      <input type="email" placeholder="Email" value={f.email} onChange={set('email')} required />
      <input type="password" placeholder="Password (6+ chars)" value={f.password} onChange={set('password')} required />
      {err && <p className="err">{err}</p>}
      <button className="btn">{reg ? 'Sign up' : 'Login'}</button>
      {!reg && <div className="demo">Fill demo:
        <a onClick={() => demo('admin@example.com', 'Admin@123')}>Admin</a>
        <a onClick={() => demo('sales@example.com', 'Sales@123')}>Sales</a>
        <a onClick={() => demo('user@example.com', 'User@123')}>User</a></div>}
      <p className="muted">{reg ? <>Have an account? <Link to="/login">Login</Link></> : <>New here? <Link to="/register">Sign up</Link></>}</p>
    </form>
  );
}
export const Login = () => <Form mode="login" />;
export const Register = () => <Form mode="register" />;
