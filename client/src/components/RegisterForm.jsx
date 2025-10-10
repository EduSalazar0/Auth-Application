import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
const API = import.meta.env.VITE_API_URL ?? 'http://localhost:4000/api'

export default function RegisterForm(){
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const navigate = useNavigate()

  async function handleSubmit(e){
    e.preventDefault()
    setError('')
    try{
      const res = await fetch(`${API}/auth/register`, {
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body: JSON.stringify({ name, email, password })
      })
      if(!res.ok){
        const payload = await res.json().catch(()=>({message:'Registration failed'}))
        throw new Error(payload.message || 'Registration failed')
      }
      navigate('/login')
    }catch(err){ setError(err.message) }
  }

  return (
    <form className="form-content" onSubmit={handleSubmit}>
      <label>Name</label>
      <input value={name} onChange={e=>setName(e.target.value)} required />
      <label>Email</label>
      <input type="email" value={email} onChange={e=>setEmail(e.target.value)} required />
      <label>Password</label>
      <input type="password" value={password} onChange={e=>setPassword(e.target.value)} minLength={8} required />
      {error && <p className="error">{error}</p>}
      <button className="btn" type="submit">Create account</button>
    </form>
  )
}
