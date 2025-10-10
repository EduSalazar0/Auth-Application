import RegisterForm from '../components/RegisterForm'

export default function Register() {
  return (
    <div className="layout">
      <section className="left">
        <div className="brand"><h1>Create account</h1></div>
      </section>
      <section className="right">
        <div className="content">
          <h2 className="title">Sign up</h2>
          <RegisterForm />
        </div>
      </section>
    </div>
  )
}
