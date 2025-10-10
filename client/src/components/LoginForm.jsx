import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

const API = import.meta.env.VITE_API_URL ?? 'http://localhost:4001/api'

export default function LoginForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const navigate = useNavigate()

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    try {
      const res = await fetch(`${API}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      })
      if (!res.ok) {
        const payload = await res.json().catch(()=>({message:'Invalid credentials'}))
        throw new Error(payload.message || 'Invalid credentials')
      }
      const data = await res.json()
      localStorage.setItem('token', data.token)
      navigate('/')
    } catch (err) { setError(err.message) }
  }

  return (
    <form className="form-content" onSubmit={handleSubmit}>
      <label htmlFor="email">Email</label>
      <input id="email" type="email" value={email} onChange={e=>setEmail(e.target.value)} required />

      <label htmlFor="pass">Password</label>
      <input id="pass" type="password" value={password} onChange={e=>setPassword(e.target.value)} required minLength={8} />

      {error && <p className="error">{error}</p>}

      <button type="submit" className="btn">Sign in</button>
      <div className="links">
        <a href="#" onClick={(e)=>e.preventDefault()}>Forgot password?</a>
        <button type="button" className="btn ghost" onClick={()=>navigate('/register')}>Create account</button>
      </div>
    </form>
  )
}
