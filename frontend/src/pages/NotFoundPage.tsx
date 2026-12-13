import { TicketX } from 'lucide-react';
import { StatusPage } from '../components/StatusPage';
import { usePageTitle } from '../hooks/usePageTitle';

export function NotFoundPage() {
  usePageTitle('Page not found');
  return (
    <StatusPage
      codeLabel="Error 404"
      title="Page not found"
      description="The page you are looking for does not exist or has been moved."
      icon={TicketX}
    />
  );
}
