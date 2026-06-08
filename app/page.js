import Link from 'next/link'
import styles from './page.module.css'

export default function Home() {
  return (
    <main className={styles.main}>
      <div className={styles.bg}>
        <div className={styles.orb1} />
        <div className={styles.orb2} />
        <div className={styles.grid} />
      </div>

      <nav className={styles.nav}>
        <div className={styles.logo}>
          <span className={styles.logoIcon}>◈</span>
          <span>BookmarkHub</span>
        </div>
        <div className={styles.navLinks}>
          <Link href="/login" className="btn btn-ghost" style={{ fontSize: '13px', padding: '8px 16px' }}>
            Log in
          </Link>
          <Link href="/signup" className="btn btn-primary" style={{ fontSize: '13px', padding: '8px 16px' }}>
            Get started
          </Link>
        </div>
      </nav>

      <section className={styles.hero}>
        <div className={styles.badge}>✦ Your personal link universe</div>
        <h1 className={styles.title}>
          Save links.<br />
          <span className={styles.gradient}>Share what matters.</span>
        </h1>
        <p className={styles.subtitle}>
          A minimal bookmark manager with a public profile page.<br />
          Keep links private or share them with the world at <code className={styles.code}>yoursite.com/@handle</code>
        </p>
        <div className={styles.cta}>
          <Link href="/signup" className="btn btn-primary" style={{ fontSize: '14px', padding: '13px 28px' }}>
            Create your collection →
          </Link>
          <Link href="/login" className={styles.ctaSecondary}>
            Already have an account
          </Link>
        </div>

        <div className={styles.features}>
          <div className={styles.feature}>
            <span className={styles.featureIcon}>⬡</span>
            <span>Public &amp; private bookmarks</span>
          </div>
          <div className={styles.feature}>
            <span className={styles.featureIcon}>⬡</span>
            <span>Unique @handle profile</span>
          </div>
          <div className={styles.feature}>
            <span className={styles.featureIcon}>⬡</span>
            <span>Secure &amp; private</span>
          </div>
        </div>
      </section>
    </main>
  )
}
