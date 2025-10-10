export default function UserTable({ users, onEdit, onDelete }){
  return (
    <table className="table">
      <thead>
        <tr>
          <th>ID</th><th>Name</th><th>Email</th><th>Role</th><th>Actions</th>
        </tr>
      </thead>
      <tbody>
        {users.map(u=> (
          <tr key={u.id}>
            <td>{u.id}</td>
            <td>{u.name}</td>
            <td>{u.email}</td>
            <td>{u.role}</td>
            <td>
              <button className="btn ghost" onClick={()=>onEdit(u)}>Edit</button>
              <button className="btn danger" onClick={()=>onDelete(u.id)}>Delete</button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}