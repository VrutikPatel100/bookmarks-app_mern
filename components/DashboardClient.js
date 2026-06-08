'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '../lib/supabase/client'
import styles from './DashboardClient.module.css'

export default function DashboardClient({ user, profile, initialBookmarks }) {
  const [bookmarks, setBookmarks] = useState(initialBookmarks)
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [formData, setFormData] = useState({ title: '', url: '', is_public: false })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('all')
  const router = useRouter()
  const supabase = createClient()

  const handle = profile?.handle || user.user_metadata?.handle || '—'

  async function handleLogout() {
    await supabase.auth.signOut()
    router.push('/')
    router.refresh()
  }

  function openAdd() {
    setFormData({ title: '', url: '', is_public: false })
    setEditingId(null)
    setShowForm(true)
    setError('')
  }

  function openEdit(bm) {
    setFormData({ title: bm.title, url: bm.url, is_public: bm.is_public })
    setEditingId(bm.id)
    setShowForm(true)
    setError('')
  }

  async function handleSave(e) {
    e.preventDefault()
    setLoading(true)
    setError('')

    let urlToSave = formData.url.trim()
    if (urlToSave && !urlToSave.startsWith('http')) {
      urlToSave = 'https://' + urlToSave
    }

    if (editingId) {
      // UPDATE — RLS ensures only owner can update
      const { data, error: err } = await supabase
        .from('bookmarks')
        .update({
          title: formData.title.trim(),
          url: urlToSave,
          is_public: formData.is_public,
        })
        .eq('id', editingId)
        .eq('user_id', user.id)  // Extra safety
        .select()
        .single()

      if (err) {
        setError(err.message)
      } else {
        setBookmarks(prev => prev.map(b => b.id === editingId ? data : b))
        setShowForm(false)
      }
    } else {
      // INSERT
      const { data, error: err } = await supabase
        .from('bookmarks')
        .insert({
          user_id: user.id,
          title: formData.title.trim(),
          url: urlToSave,
          is_public: formData.is_public,
        })
        .select()
        .single()

      if (err) {
        setError(err.message)
      } else {
        setBookmarks(prev => [data, ...prev])
        setShowForm(false)
      }
    }

    setLoading(false)
  }

  async function handleDelete(id) {
    if (!confirm('Delete this bookmark?')) return

    const { error: err } = await supabase
      .from('bookmarks')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id)  // Extra safety

    if (!err) {
      setBookmarks(prev => prev.filter(b => b.id !== id))
    }
  }

  const filtered = bookmarks.filter(b => {
    if (filter === 'public') return b.is_public
    if (filter === 'private') return !b.is_public
    return true
  })

  return (
    <div className={styles.page}>
      {/* Sidebar */}
      <aside className={styles.sidebar}>
        <div className={styles.sidebarTop}>
          <div className={styles.brand}>
            <span className={styles.brandIcon}>◈</span>
            <span className={styles.brandName}>BookmarkHub</span>
          </div>

          <div className={styles.profileBox}>
            <div className={styles.avatar}>
              {(user.email || '?')[0].toUpperCase()}
            </div>
            <div>
              <div className={styles.profileHandle}>@{handle}</div>
              <div className={styles.profileEmail}>{user.email}</div>
            </div>
          </div>

          <nav className={styles.nav}>
            <button
              className={`${styles.navItem} ${filter === 'all' ? styles.navActive : ''}`}
              onClick={() => setFilter('all')}
            >
              <span>⊞</span> All bookmarks
              <span className={styles.navCount}>{bookmarks.length}</span>
            </button>
            <button
              className={`${styles.navItem} ${filter === 'public' ? styles.navActive : ''}`}
              onClick={() => setFilter('public')}
            >
              <span>◎</span> Public
              <span className={styles.navCount}>{bookmarks.filter(b => b.is_public).length}</span>
            </button>
            <button
              className={`${styles.navItem} ${filter === 'private' ? styles.navActive : ''}`}
              onClick={() => setFilter('private')}
            >
              <span>◉</span> Private
              <span className={styles.navCount}>{bookmarks.filter(b => !b.is_public).length}</span>
            </button>
          </nav>

          <a
            href={`/${handle}`}
            target="_blank"
            className={styles.publicLink}
          >
            View public profile →
          </a>
        </div>

        <button onClick={handleLogout} className={styles.logoutBtn}>
          Sign out
        </button>
      </aside>

      {/* Main content */}
      <main className={styles.main}>
        <div className={styles.topBar}>
          <div>
            <h1 className={styles.heading}>
              {filter === 'all' ? 'All Bookmarks' : filter === 'public' ? 'Public Bookmarks' : 'Private Bookmarks'}
            </h1>
            <p className={styles.subheading}>{filtered.length} link{filtered.length !== 1 ? 's' : ''}</p>
          </div>
          <button onClick={openAdd} className="btn btn-primary">
            + Add bookmark
          </button>
        </div>

        {/* Form modal */}
        {showForm && (
          <div className={styles.modalOverlay} onClick={() => setShowForm(false)}>
            <div className={styles.modal} onClick={e => e.stopPropagation()}>
              <h2 className={styles.modalTitle}>
                {editingId ? 'Edit bookmark' : 'Add bookmark'}
              </h2>

              <form onSubmit={handleSave} className={styles.form}>
                <div className={styles.field}>
                  <label className={styles.label}>Title</label>
                  <input
                    className="input"
                    placeholder="My favorite site"
                    value={formData.title}
                    onChange={e => setFormData(p => ({ ...p, title: e.target.value }))}
                    required
                  />
                </div>

                <div className={styles.field}>
                  <label className={styles.label}>URL</label>
                  <input
                    className="input"
                    placeholder="https://example.com"
                    value={formData.url}
                    onChange={e => setFormData(p => ({ ...p, url: e.target.value }))}
                    required
                  />
                </div>

                <div className={styles.toggleRow}>
                  <div>
                    <div className={styles.toggleLabel}>Public bookmark</div>
                    <div className={styles.toggleHint}>Visible on your public profile</div>
                  </div>
                  <button
                    type="button"
                    className={`${styles.toggle} ${formData.is_public ? styles.toggleOn : ''}`}
                    onClick={() => setFormData(p => ({ ...p, is_public: !p.is_public }))}
                  >
                    <span className={styles.toggleDot} />
                  </button>
                </div>

                {error && <p className="error-msg">{error}</p>}

                <div className={styles.formActions}>
                  <button type="button" className="btn btn-ghost" onClick={() => setShowForm(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary" disabled={loading}>
                    {loading ? 'Saving...' : editingId ? 'Save changes' : 'Add bookmark'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Bookmark list */}
        {filtered.length === 0 ? (
          <div className={styles.empty}>
            <span className={styles.emptyIcon}>◈</span>
            <p>No bookmarks yet.</p>
            <button onClick={openAdd} className="btn btn-ghost">
              Add your first bookmark
            </button>
          </div>
        ) : (
          <div className={styles.list}>
            {filtered.map(bm => (
              <BookmarkCard
                key={bm.id}
                bookmark={bm}
                onEdit={() => openEdit(bm)}
                onDelete={() => handleDelete(bm.id)}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  )
}

function BookmarkCard({ bookmark, onEdit, onDelete }) {
  const domain = (() => {
    try { return new URL(bookmark.url).hostname }
    catch { return bookmark.url }
  })()

  return (
    <div className={styles.card}>
      <div className={styles.cardLeft}>
        <img
          src={`https://www.google.com/s2/favicons?domain=${domain}&sz=32`}
          alt=""
          className={styles.favicon}
          onError={e => { e.target.style.display = 'none' }}
        />
        <div className={styles.cardInfo}>
          <a href={bookmark.url} target="_blank" rel="noopener noreferrer" className={styles.cardTitle}>
            {bookmark.title}
          </a>
          <span className={styles.cardUrl}>{domain}</span>
        </div>
      </div>

      <div className={styles.cardRight}>
        <span className={`${styles.badge} ${bookmark.is_public ? styles.badgePublic : styles.badgePrivate}`}>
          {bookmark.is_public ? '◎ public' : '◉ private'}
        </span>
        <button className={styles.actionBtn} onClick={onEdit} title="Edit">✎</button>
        <button className={`${styles.actionBtn} ${styles.deleteBtn}`} onClick={onDelete} title="Delete">✕</button>
      </div>
    </div>
  )
}
