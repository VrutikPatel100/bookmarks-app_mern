import './globals.css'

export const metadata = {
  title: 'BookmarkHub — Your Personal Link Collection',
  description: 'Save, organize, and share your favorite links',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
