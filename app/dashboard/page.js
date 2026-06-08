import { redirect } from 'next/navigation'
import { createClient } from '../../lib/supabase/server'
import DashboardClient from '../../components/DashboardClient'

export default async function DashboardPage() {
  const supabase = createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  // Get user profile
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  // Get all bookmarks for this user (server-side, secure)
  const { data: bookmarks } = await supabase
    .from('bookmarks')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  return (
    <DashboardClient
      user={user}
      profile={profile}
      initialBookmarks={bookmarks || []}
    />
  )
}
