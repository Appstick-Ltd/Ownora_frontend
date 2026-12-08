import { redirect } from 'next/navigation';

export default function AdminMonitorRedirectPage() {
  redirect('/admin/purchases');
}
