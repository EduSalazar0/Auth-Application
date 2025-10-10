import { useState } from 'react'


export default function UserForm({ initial, onSubmit }){
  const [name, setName] = useState(initial?.name ?? '')
  const [email, setEmail] = useState(initial?.email ?? '')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState(initial?.role ?? 'USER')


  function handle(e){ e.preventDefault(); onSubmit({ name, email, password: password || undefined, role }) }


  return (
    <form onSubmit={handle} className="card">
      <h3>{initial ? 'Edit user' : 'Create user'}</h3>
      <label>Name</label>
      <input value={name} onChange={e=>setName(e.target.value)} required />
      <label>Email</label>
      <input type="email" value={email} onChange={e=>setEmail(e.target.value)} required />
      <label>Password {initial && <small>(leave blank to keep)</small>}</label>
      <input type="password" value={password} onChange={e=>setPassword(e.target.value)} minLength={initial?0:8} />
      <label>Role</label>
      <select value={role} onChange={e=>setRole(e.target.value)}>
        <option>USER</option>
        <option>ADMIN</option>
      </select>
      <button className="btn" type="submit">{initial ? 'Update' : 'Create'}</button>
    </form>
  )
}