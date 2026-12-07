import { requireAdmin } from '@/lib/auth';
import { getSettings } from '@/lib/data';
import AboutForm from '@/components/about-form';
export default async function AdminAbout() {
  await requireAdmin();
  return (<><h1 className="h1 !text-3xl">About page</h1><AboutForm s={await getSettings()} /></>);
}
