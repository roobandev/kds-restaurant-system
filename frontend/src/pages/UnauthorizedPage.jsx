import { Link } from 'react-router-dom'

export default function UnauthorizedPage() {
  return (
    <div style={{
      minHeight: '100vh', display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center', gap: 14, textAlign: 'center', padding: 20,
    }}>
      <span style={{ fontSize: 42 }}>🔒</span>
      <h2>Access Restricted</h2>
      <p style={{ color: 'var(--text-muted)', maxWidth: 360 }}>
        Your account role doesn't have permission to view this page.
      </p>
      <Link className="btn btn-primary" to="/">Go to Home</Link>
    </div>
  )
}
