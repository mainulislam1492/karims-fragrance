'use client';
import { useActionState } from 'react';
import { saveAbout } from '@/actions/admin';
import { Notice, Submit } from './form-bits';
export default function AboutForm({ s }: { s: Record<string, string> }) {
  const [state, action] = useActionState(saveAbout, undefined);
  return (
    <form action={action} className="panel space-y-4 p-5">
      <div><label className="label" htmlFor="brand_story">Brand story</label><textarea id="brand_story" name="brand_story" rows={6} className="input" defaultValue={s.brand_story} /></div>
      {[['facebook_url', 'Facebook page link'], ['instagram_url', 'Instagram link'], ['whatsapp_url', 'WhatsApp link']].map(([k, l]) => (
        <div key={k}><label className="label" htmlFor={k}>{l}</label><input id={k} name={k} type="url" className="input" placeholder="https://" defaultValue={s[k]} /></div>))}
       <div><label className="label" htmlFor="bkash_number">bKash number customers send money to</label><input id="bkash_number" name="bkash_number" className="input" inputMode="tel" placeholder="01XXXXXXXXX" defaultValue={s.bkash_number} /></div>
      <div><label className="label" htmlFor="developer_credits">Developer credits</label><input id="developer_credits" name="developer_credits" className="input" defaultValue={s.developer_credits} /></div>
      <Notice state={state} /><Submit className="btn-gold">Save changes</Submit>
    </form>
  );
}
