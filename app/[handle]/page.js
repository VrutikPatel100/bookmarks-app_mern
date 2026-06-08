import { createClient } from '../../lib/supabase/server'
import { notFound } from 'next/navigation'
import styles from './profile.module.css'

export async function generateMetadata({ params }) {
  return {
    title: `@${params.handle} — BookmarkHub`,
    description: `Public bookmarks by @${params.handle}`,
  }
}

export default async function ProfilePage({ params }) {
  const { handle } = params
  const supabase = createClient()

  // Find the user by handle
  const { data: profile } = await supabase
    .from('profiles')
    .select('id, handle, created_at')
    .eq('handle', handle.toLowerCase())
    .single()

  if (!profile) notFound()

  // Get ONLY public bookmarks — RLS also enforces this
  const { data: bookmarks } = await supabase
    .from('bookmarks')
    .select('id, title, url, created_at')
    .eq('user_id', profile.id)
    .eq('is_public', true)
    .order('created_at', { ascending: false })

  return (
    <div className={styles.page}>
      <div className={styles.bg}>
        <div className={styles.orb} />
      </div>

      <div className="container">
        <nav className={styles.nav}>
          <a href="/" className={styles.brand}>
            <span className={styles.brandIcon}>◈</span>
            <span>BookmarkHub</span>
          </a>
          <a href="/signup" className="btn btn-primary" style={{ fontSize: '12px', padding: '8px 16px' }}>
            Create yours →
          </a>
        </nav>

        <div className={styles.header}>
          <div className={styles.avatar}>
            {handle[0].toUpperCase()}
          </div>
          <h1 className={styles.handleTitle}>@{handle}</h1>
          <p className={styles.meta}>{bookmarks?.length || 0} public bookmark{bookmarks?.length !== 1 ? 's' : ''}</p>
        </div>

        {!bookmarks || bookmarks.length === 0 ? (
          <div className={styles.empty}>
            <span>◈</span>
            <p>No public bookmarks yet.</p>
          </div>
        ) : (
          <div className={styles.list}>
            {bookmarks.map(bm => (
              <PublicBookmark key={bm.id} bookmark={bm} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function PublicBookmark({ bookmark }) {
  const domain = (() => {
    try { return new URL(bookmark.url).hostname }
    catch { return bookmark.url }
  })()

  return (
    <a
      href={bookmark.url}
      target="_blank"
      rel="noopener noreferrer"
      className={styles.card}
    >
      <div className={styles.cardLeft}>
        <img
          src={`https://www.google.com/s2/favicons?domain=${domain}&sz=32`}
          alt=""
          className={styles.favicon}
        />
        <div>
          <div className={styles.cardTitle}>{bookmark.title}</div>
          <div className={styles.cardUrl}>{domain}</div>
        </div>
      </div>
      <span className={styles.arrow}>↗</span>
    </a>
  )
}
