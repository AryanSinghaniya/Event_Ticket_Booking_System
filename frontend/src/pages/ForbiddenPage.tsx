import { ShieldAlert } from 'lucide-react';
import { StatusPage } from '../components/StatusPage';
import { usePageTitle } from '../hooks/usePageTitle';

export function ForbiddenPage() {
  usePageTitle('Access denied');
  return (
    <StatusPage
      codeLabel="Error 403"
      title="Access denied"
      description="You do not have permission to view this page. Admin access is required."
      icon={ShieldAlert}
    />
  );
}
