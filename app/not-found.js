import Link from 'next/link'

export default function NotFound() {
  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '16px',
      textAlign: 'center',
      padding: '24px',
    }}>
      <span style={{ fontSize: '48px', color: 'var(--accent)' }}>◈</span>
      <h1 style={{ fontFamily: 'Syne, sans-serif', fontSize: '28px', fontWeight: 800 }}>
        Page not found
      </h1>
      <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>
        This handle or page doesn&apos;t exist.
      </p>
      <Link href="/" className="btn btn-ghost">
        Go home
      </Link>
    </div>
  )
}
