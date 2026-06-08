'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '../../lib/supabase/client'
import styles from '../auth.module.css'

export default function SignupPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [handle, setHandle] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  function sanitizeHandle(val) {
    return val.toLowerCase().replace(/[^a-z0-9_-]/g, '')
  }

  async function handleSignup(e) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const cleanHandle = sanitizeHandle(handle)
    if (!cleanHandle || cleanHandle.length < 3) {
      setError('Handle must be at least 3 characters (a-z, 0-9, _ or -)')
      setLoading(false)
      return
    }

    // Check handle uniqueness
    const { data: existing } = await supabase
      .from('profiles')
      .select('id')
      .eq('handle', cleanHandle)
      .maybeSingle()  // ← YAHAN

    if (existing) {
      setError('This handle is already taken. Try another.')
      setLoading(false)
      return
    }

    const { data, error: signupError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { handle: cleanHandle },
        emailRedirectTo: `${window.location.origin}/dashboard`,
      },
    })

    if (signupError) {
      setError(signupError.message)
      setLoading(false)
      return
    }

    // Send welcome email via our API
    if (data?.user) {
      await fetch('/api/send-welcome', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, handle: cleanHandle }),
      })
    }

    setDone(true)
    setLoading(false)
  }

  if (done) {
    return (
      <div className={styles.page}>
        <div className={styles.card + ' fade-up'}>
          <div className={styles.header}>
            <span className={styles.icon}>✦</span>
            <h1 className={styles.title}>Check your email</h1>
            <p className={styles.subtitle}>
              We sent a confirmation link to <strong>{email}</strong>.<br />
              Click it to activate your account and start bookmarking!
            </p>
          </div>
          <Link href="/login" className="btn btn-ghost" style={{ width: '100%', justifyContent: 'center' }}>
            Go to login
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className={styles.page}>
      <div className={styles.bg}>
        <div className={styles.orb} />
      </div>

      <div className={styles.card + ' fade-up'}>
        <Link href="/" className={styles.back}>← Back</Link>

        <div className={styles.header}>
          <span className={styles.icon}>◈</span>
          <h1 className={styles.title}>Create account</h1>
          <p className={styles.subtitle}>Claim your @handle and start saving links</p>
        </div>

        <form onSubmit={handleSignup} className={styles.form}>
          <div className={styles.field}>
            <label className={styles.label}>Your @handle</label>
            <div className={styles.handleWrap}>
              <span className={styles.handleAt}>@</span>
              <input
                type="text"
                className="input"
                style={{ paddingLeft: '32px' }}
                placeholder="yourname"
                value={handle}
                onChange={e => setHandle(sanitizeHandle(e.target.value))}
                required
                minLength={3}
                maxLength={30}
              />
            </div>
            <span className={styles.hint}>Your public profile: site.com/@{handle || 'yourname'}</span>
          </div>

          <div className={styles.field}>
            <label className={styles.label}>Email</label>
            <input
              type="email"
              className="input"
              placeholder="you@example.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
            />
          </div>

          <div className={styles.field}>
            <label className={styles.label}>Password</label>
            <input
              type="password"
              className="input"
              placeholder="min. 8 characters"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
              minLength={8}
            />
          </div>

          {error && <p className="error-msg">{error}</p>}

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', justifyContent: 'center', padding: '13px' }}
            disabled={loading}
          >
            {loading ? 'Creating account...' : 'Create account →'}
          </button>
        </form>

        <p className={styles.footer}>
          Already have an account?{' '}
          <Link href="/login" className={styles.link}>Sign in</Link>
        </p>
      </div>
    </div>
  )
}
