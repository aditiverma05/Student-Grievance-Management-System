function Navbar({ user, onLogout }) {
  return (
    <nav className="navbar">
      <h2>🎓 Grievance Portal</h2>
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <span>Welcome, {user?.name}</span>
        <button className="btn-logout" onClick={onLogout}>Logout</button>
      </div>
    </nav>
  )
}

export default Navbar
