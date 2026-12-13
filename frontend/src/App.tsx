import { Calendar, LogIn, ShieldCheck, Ticket, UserPlus } from 'lucide-react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Toaster } from 'sonner';
import { Layout } from './components/Layout';
import { PagePlaceholder } from './components/PagePlaceholder';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { useTheme } from './context/useTheme';
import { NotFoundPage } from './pages/NotFoundPage';

function ThemedToaster() {
  const { theme } = useTheme();
  return <Toaster position="top-right" richColors theme={theme} />;
}

export function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route
              path="/"
              element={
                <PagePlaceholder
                  badge="Upcoming Events"
                  icon={Calendar}
                  title="Discover Live Events"
                  description="Browse concerts, conferences, sports, and theatre shows across venues."
                />
              }
            />
            <Route
              path="/login"
              element={
                <PagePlaceholder
                  badge="Authentication"
                  icon={LogIn}
                  title="Sign in to TicketNest"
                  description="Sign in with your email and password to book seats and manage tickets."
                />
              }
            />
            <Route
              path="/register"
              element={
                <PagePlaceholder
                  badge="New Account"
                  icon={UserPlus}
                  title="Create your TicketNest account"
                  description="Register as a member to reserve seats for upcoming events."
                />
              }
            />
            <Route
              path="/bookings"
              element={
                <PagePlaceholder
                  badge="Tickets"
                  icon={Ticket}
                  title="My Bookings"
                  description="View your confirmed reservations and manage ticket cancellations."
                />
              }
            />
            <Route
              path="/admin"
              element={
                <PagePlaceholder
                  badge="Admin Console"
                  icon={ShieldCheck}
                  title="Manage Events & Inventory"
                  description="Create, edit, delete, and add seats to events from the admin dashboard."
                />
              }
            />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
        <ThemedToaster />
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
