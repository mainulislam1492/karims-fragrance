import { getSettings } from '@/lib/data';
export const dynamic = 'force-dynamic';
export const metadata = { title: 'About' };

export default async function About() {
  const s = await getSettings();
  const links = [['Facebook', s.facebook_url], ['Instagram', s.instagram_url], ['WhatsApp', s.whatsapp_url]].filter(([, u]) => u);
  return (
    <div className="wrap max-w-3xl space-y-8 py-12">
      <h1 className="h1">About Karim&rsquo;s Fragrance</h1>
      <p className="whitespace-pre-line text-lg leading-relaxed text-muted">{s.brand_story}</p>
      {links.length > 0 && (<div className="space-y-3"><h2 className="h2">Find us online</h2>
        <ul className="flex flex-wrap gap-3">{links.map(([n, u]) => <li key={n}><a href={u} target="_blank" rel="noopener noreferrer" className="btn-outline">{n}</a></li>)}</ul></div>)}
      {s.developer_credits && <p className="border-t border-line pt-6 text-sm text-muted">{s.developer_credits}</p>}
    </div>
  );
}
