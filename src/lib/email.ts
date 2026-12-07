import 'server-only';
export async function sendWelcomeEmail(to: string, name: string) {
  if (!process.env.RESEND_API_KEY) return;
  try {
    await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM, to, subject: "Welcome to Karim's Fragrance",
        html: `<div style="font-family:Georgia,serif;color:#2b2118"><h2>Welcome${name ? ', ' + name.replace(/[<>&]/g, '') : ''}.</h2><p>Your account is ready. Browse the collection, save favourites, and order with bKash or cash on delivery.</p><p>Karim's Fragrance</p></div>`,
      }),
    });
  } catch { /* email must never block registration */ }
}
