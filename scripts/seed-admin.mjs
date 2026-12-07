// Creates the single pre-seeded admin (self-registration for admins does not exist).
import { createClient } from '@supabase/supabase-js';
const { NEXT_PUBLIC_SUPABASE_URL: url, SUPABASE_SERVICE_ROLE_KEY: key, ADMIN_EMAIL: email, ADMIN_PASSWORD: password } = process.env;
if (!url || !key || !email || !password) { console.error('Set Supabase URL, service role key, ADMIN_EMAIL and ADMIN_PASSWORD in .env.local'); process.exit(1); }
const sb = createClient(url, key, { auth: { persistSession: false } });
const { data, error } = await sb.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { full_name: 'Karim' } });
if (error && !/already/i.test(error.message)) { console.error(error.message); process.exit(1); }
let id = data?.user?.id;
if (!id) { const list = await sb.auth.admin.listUsers({ perPage: 1000 }); id = list.data.users.find((u) => u.email === email)?.id; }
const { error: e2 } = await sb.from('profiles').update({ role: 'admin' }).eq('id', id);
if (e2) { console.error(e2.message); process.exit(1); }
console.log(`Admin ready: ${email}`);
