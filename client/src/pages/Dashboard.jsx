import { useEffect, useState } from 'react'
import UserTable from '../components/UserTable'
import UserForm from '../components/UserForm'
import Toast from '../components/Toast'

const API = import.meta.env.VITE_API_URL ?? 'http://localhost:4001/api'

export default function Dashboard(){
  const [users, setUsers] = useState([])
  const [editing, setEditing] = useState(null)
  const [notice, setNotice] = useState(null) // {type, message}

  function flash(message, type='success'){ setNotice({ message, type }) }

  function getToken(){ return localStorage.getItem('token') }

  async function fetchUsers(){
    const res = await fetch(`${API}/users`, { headers: { Authorization: `Bearer ${getToken()}` } })
    if(!res.ok){
      const payload = await res.json().catch(()=>({message:'Failed to fetch users'}))
      return flash(payload.message || 'Failed to fetch users', 'error')
    }
    setUsers(await res.json())
  }

  useEffect(()=>{ fetchUsers() }, [])

  async function createOrUpdate(payload){
    const method = editing ? 'PUT' : 'POST'
    const url = editing ? `${API}/users/${editing.id}` : `${API}/users`
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getToken()}` },
      body: JSON.stringify(payload)
    })
    if(!res.ok){
      const payloadErr = await res.json().catch(()=>({message:'Operation failed'}))
      return flash(payloadErr.message || 'Operation failed', 'error')
    }
    setEditing(null)
    await fetchUsers()
    flash(editing ? 'User updated successfully' : 'User created successfully', 'success')
  }

  async function remove(id){
    const res = await fetch(`${API}/users/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${getToken()}` } })
    if(!res.ok){
      const payloadErr = await res.json().catch(()=>({message:'Delete failed'}))
      return flash(payloadErr.message || 'Delete failed', 'error')
    }
    await fetchUsers()
    flash('User deleted successfully', 'success')
  }

  return (
    <div className="page">
      {/* TOASTS */}
      <div className="toast-container">
        {notice && <Toast message={notice.message} type={notice.type} onClose={()=>setNotice(null)} />}
      </div>

      <header className="topbar">
        <h1>User Admin</h1>
        <button className="btn" onClick={()=>{ localStorage.removeItem('token'); location.href='/login' }}>Log out</button>
      </header>

      <main className="grid">
        <section>
          <UserForm key={editing?.id ?? 'new'} initial={editing} onSubmit={createOrUpdate} />
        </section>
        <section>
          <UserTable users={users} onEdit={setEditing} onDelete={remove} />
        </section>
      </main>
    </div>
  )
}
