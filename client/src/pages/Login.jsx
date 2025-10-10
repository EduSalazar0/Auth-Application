import LoginForm from '../components/LoginForm'

export default function Login() {
  return (
    <div className="layout">
      <section className="left">
        <div className="brand">
          <h1>Welcome back</h1>
          <p>Sign in to manage users securely.</p>
        </div>
      </section>
      <section className="right">
        <div className="content">
          <h2 className="title">Sign in</h2>
          <LoginForm />
        </div>
      </section>
    </div>
  )
}
