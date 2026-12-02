import { useEffect, useRef, useState } from 'react';
import api, { errMsg } from '../api.js';
import { useApp } from '../App.jsx';

const empty = { name: '', description: '', price: '', category: '' };

export function Manage() {
  const { say } = useApp();
  const [list, setList] = useState([]);
  const [f, setF] = useState(empty);
  const [editing, setEditing] = useState(null);
  const file = useRef();
  const load = () => api.get('/products/manage/list').then((r) => setList(r.data));
  useEffect(() => { load(); }, []);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    Object.entries(f).forEach(([k, v]) => fd.append(k, v));
    if (file.current.files[0]) fd.append('image', file.current.files[0]);
    try {
      editing ? await api.put('/products/' + editing, fd) : await api.post('/products', fd);
      say(editing ? 'Product updated' : 'Product added');
      setF(empty); setEditing(null); file.current.value = ''; load();
    } catch (x) { say(errMsg(x)); }
  };
  const edit = (p) => { setEditing(p._id); setF({ name: p.name, description: p.description || '', price: p.price, category: p.category }); window.scrollTo(0, 0); };
  const del = async (id) => { if (confirm('Delete product?')) { try { await api.delete('/products/' + id); load(); } catch (x) { say(errMsg(x)); } } };

  return (
    <>
      <h2>{editing ? 'Edit product' : 'Add product'}</h2>
      <form className="card form" onSubmit={submit}>
        <input placeholder="Name" value={f.name} onChange={set('name')} required />
        <input placeholder="Category" value={f.category} onChange={set('category')} required />
        <input type="number" placeholder="Price (₹)" value={f.price} onChange={set('price')} required />
        <input placeholder="Description" value={f.description} onChange={set('description')} />
        <input type="file" accept="image/*" ref={file} />
        <div><button className="btn">{editing ? 'Save changes' : 'Add product'}</button>{editing && <button type="button" className="link" onClick={() => { setEditing(null); setF(empty); }}>Cancel</button>}</div>
      </form>
      <h2>Products</h2>
      <div className="card">
        {list.map((p) => (
          <div className="line" key={p._id}>
            <div className="thumb" style={{ backgroundImage: `url(${p.image})` }} />
            <div className="grow"><b>{p.name}</b><br /><small>{p.category} · ₹{p.price} · by {p.seller?.name}</small></div>
            <button className="link" onClick={() => edit(p)}>Edit</button><button className="link danger" onClick={() => del(p._id)}>Delete</button>
          </div>
        ))}
      </div>
    </>
  );
}

export function Users() {
  const { user, say } = useApp();
  const [users, setUsers] = useState([]);
  const load = () => api.get('/users').then((r) => setUsers(r.data));
  useEffect(() => { load(); }, []);
  const role = async (id, r) => { try { await api.put(`/users/${id}/role`, { role: r }); load(); } catch (e) { say(errMsg(e)); } };
  const del = async (id) => { if (confirm('Delete user?')) { try { await api.delete('/users/' + id); load(); } catch (e) { say(errMsg(e)); } } };
  return (
    <>
      <h2>Users & roles</h2>
      <div className="card">
        {users.map((u) => (
          <div className="line" key={u._id}>
            <div className="grow"><b>{u.name}</b><br /><small>{u.email}</small></div>
            <select value={u.role} disabled={u._id === user.id} onChange={(e) => role(u._id, e.target.value)}><option>user</option><option>sales</option><option>admin</option></select>
            {u._id !== user.id && <button className="link danger" onClick={() => del(u._id)}>Delete</button>}
          </div>
        ))}
      </div>
    </>
  );
}
