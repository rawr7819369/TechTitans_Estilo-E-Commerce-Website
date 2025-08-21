
import { redirect } from 'next/navigation';

export default function AdminPage() {
  // Redirect to the analytics dashboard by default
  redirect('/admin/analytics');
}
