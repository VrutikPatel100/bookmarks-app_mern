import { Resend } from 'resend'
import { NextResponse } from 'next/server'

const resend = new Resend(process.env.RESEND_API_KEY)

export async function POST(request) {
  try {
    const { email, handle } = await request.json()

    if (!email || !handle) {
      return NextResponse.json({ error: 'Missing fields' }, { status: 400 })
    }

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://yourdomain.vercel.app'

    const { data, error } = await resend.emails.send({
      from: process.env.RESEND_FROM_EMAIL || 'BookmarkHub <onboarding@resend.dev>',
      to: email,
      subject: `Welcome to BookmarkHub, @${handle}! 🔖`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1">
        </head>
        <body style="margin:0;padding:0;background:#0a0a0f;font-family:monospace;">
          <div style="max-width:520px;margin:40px auto;padding:0 20px;">
            <div style="background:#13131a;border:1px solid #2a2a3a;border-radius:16px;padding:40px;">
              
              <div style="text-align:center;margin-bottom:32px;">
                <span style="font-size:40px;color:#6366f1;">◈</span>
                <h1 style="font-family:sans-serif;font-size:28px;font-weight:800;color:#e8e8f0;margin:16px 0 8px;">
                  Welcome to BookmarkHub!
                </h1>
                <p style="color:#7878a0;font-size:14px;margin:0;">
                  Your link collection starts here.
                </p>
              </div>

              <div style="background:#1c1c26;border:1px solid #2a2a3a;border-radius:10px;padding:16px;margin-bottom:24px;text-align:center;">
                <p style="color:#7878a0;font-size:12px;margin:0 0 6px;letter-spacing:1px;text-transform:uppercase;">Your handle</p>
                <p style="color:#6366f1;font-size:22px;font-weight:700;margin:0;font-family:sans-serif;">@${handle}</p>
              </div>

              <p style="color:#7878a0;font-size:14px;line-height:1.7;margin-bottom:24px;">
                Hey <strong style="color:#e8e8f0;">@${handle}</strong> 👋<br><br>
                Your account is now active. You can start saving bookmarks, keep some private, and share others publicly via your profile page.
              </p>

              <div style="margin-bottom:24px;">
                <a href="${appUrl}/dashboard" 
                   style="display:block;text-align:center;background:#6366f1;color:white;padding:14px;border-radius:8px;text-decoration:none;font-weight:600;font-size:14px;font-family:sans-serif;">
                  Go to your dashboard →
                </a>
              </div>

              <div style="background:#1c1c26;border:1px solid #2a2a3a;border-radius:10px;padding:16px;margin-bottom:24px;">
                <p style="color:#7878a0;font-size:12px;margin:0 0 8px;letter-spacing:1px;text-transform:uppercase;">Your public profile</p>
                <a href="${appUrl}/@${handle}" style="color:#6366f1;font-size:14px;text-decoration:none;">
                  ${appUrl}/@${handle}
                </a>
              </div>

              <p style="color:#4a4a6a;font-size:12px;text-align:center;margin:0;">
                BookmarkHub · You signed up with ${email}
              </p>
            </div>
          </div>
        </body>
        </html>
      `,
    })

    if (error) {
      console.error('Resend error:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true, id: data?.id })
  } catch (err) {
    console.error('Welcome email error:', err)
    return NextResponse.json({ error: 'Internal error' }, { status: 500 })
  }
}
