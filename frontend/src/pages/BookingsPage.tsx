import { AlertCircle, ArrowRight, RefreshCw, Ticket } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { bookingsApi } from '../api/bookings.api';
import { ApiError } from '../api/client';
import { BookingItem } from '../components/bookings/BookingItem';
import { CancelBookingModal } from '../components/bookings/CancelBookingModal';
import type { Booking, BookingWithEvent } from '../types/api';
import { usePageTitle } from '../hooks/usePageTitle';

type BookingFilterTab = 'all' | 'confirmed' | 'cancelled';

const SKELETON_COUNT = 4;

interface BookingsLoadResult {
  reloadKey: number;
  bookings: BookingWithEvent[];
  error: string | null;
  nowMs: number;
}

function BookingSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:flex-row lg:items-center lg:justify-between dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="flex items-start gap-4">
        <div className="hidden h-12 w-12 animate-pulse rounded-xl bg-slate-200 sm:block dark:bg-slate-800" />
        <div className="space-y-2.5">
          <div className="h-5 w-44 animate-pulse rounded-lg bg-slate-200 sm:w-52 dark:bg-slate-800" />
          <div className="h-4 w-52 animate-pulse rounded bg-slate-200 sm:w-72 dark:bg-slate-800" />
          <div className="h-3 w-36 animate-pulse rounded bg-slate-200 sm:w-40 dark:bg-slate-800" />
        </div>
      </div>
      <div className="flex items-center justify-between gap-4 border-t border-slate-100 pt-4 lg:border-t-0 lg:pt-0 dark:border-slate-800">
        <div className="h-8 w-24 animate-pulse rounded-lg bg-slate-200 dark:bg-slate-800" />
        <div className="h-11 w-32 animate-pulse rounded-xl bg-slate-200 dark:bg-slate-800" />
      </div>
    </div>
  );
}

export function BookingsPage() {
  usePageTitle('My Bookings');
  const [reloadKey, setReloadKey] = useState(0);
  const [result, setResult] = useState<BookingsLoadResult | null>(null);
  const [activeTab, setActiveTab] = useState<BookingFilterTab>('all');
  const [bookingToCancel, setBookingToCancel] = useState<BookingWithEvent | null>(null);

  useEffect(() => {
    let cancelled = false;

    const fetchBookings = async () => {
      try {
        const data = await bookingsApi.getMine();
        if (!cancelled) {
          setResult({
            reloadKey,
            bookings: data.bookings,
            error: null,
            nowMs: Date.now(),
          });
        }
      } catch (err) {
        if (!cancelled) {
          const message =
            err instanceof ApiError
              ? err.message
              : 'Could not load your bookings. Please try again.';
          setResult({
            reloadKey,
            bookings: [],
            error: message,
            nowMs: Date.now(),
          });
        }
      }
    };

    void fetchBookings();
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const handleRetry = () => {
    setReloadKey((prev) => prev + 1);
  };

  const handleBookingCancelled = (updated: Booking) => {
    setResult((prev) => {
      if (!prev) {
        return prev;
      }
      return {
        ...prev,
        bookings: prev.bookings.map((item) =>
          item.id === updated.id
            ? {
                ...item,
                status: updated.status,
                cancelledAt: updated.cancelledAt,
              }
            : item
        ),
      };
    });
  };

  const loading = result?.reloadKey !== reloadKey;
  const error = result?.reloadKey === reloadKey ? result.error : null;
  const allBookings = result?.reloadKey === reloadKey ? result.bookings : [];
  const nowMs = result?.nowMs ?? 0;

  const confirmedCount = allBookings.filter((b) => b.status === 'confirmed').length;
  const cancelledCount = allBookings.filter((b) => b.status === 'cancelled').length;

  const filteredBookings =
    activeTab === 'all'
      ? allBookings
      : allBookings.filter((b) => b.status === activeTab);

  const tabs: { id: BookingFilterTab; label: string; count: number }[] = [
    { id: 'all', label: 'All', count: allBookings.length },
    { id: 'confirmed', label: 'Confirmed', count: confirmedCount },
    { id: 'cancelled', label: 'Cancelled', count: cancelledCount },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            My Bookings
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Track your upcoming event tickets and manage cancellations.
          </p>
        </div>

        <Link
          to="/"
          className="inline-flex min-h-[44px] items-center justify-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 shadow-xs transition-colors duration-150 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 sm:self-auto dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <span>Browse events</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      {!loading && !error && allBookings.length > 0 && (
        <div
          role="tablist"
          aria-label="Filter bookings by status"
          className="flex flex-wrap gap-2 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xs sm:inline-flex dark:border-slate-800 dark:bg-slate-900"
        >
          {tabs.map((tab) => {
            const isSelected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 text-sm font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                  isSelected
                    ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs ${
                    isSelected
                      ? 'bg-white/20 text-white'
                      : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {loading ? (
        <div aria-busy="true" aria-label="Loading your bookings" className="space-y-4">
          {Array.from({ length: SKELETON_COUNT }, (_, idx) => (
            <BookingSkeleton key={idx} />
          ))}
        </div>
      ) : error ? (
        <div
          role="alert"
          className="mx-auto max-w-lg rounded-2xl border border-red-200 bg-white p-8 text-center shadow-sm dark:border-red-900/60 dark:bg-slate-900"
        >
          <div className="mx-auto mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600 dark:bg-red-950/60 dark:text-red-400">
            <AlertCircle className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Failed to load bookings
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">{error}</p>
          <button
            type="button"
            onClick={handleRetry}
            className="mt-5 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 transition-colors duration-150 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            <span>Retry</span>
          </button>
        </div>
      ) : allBookings.length === 0 ? (
        <div className="mx-auto max-w-lg rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="mx-auto mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
            <Ticket className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            No bookings yet
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
            You haven&apos;t booked any tickets yet. Explore upcoming events to reserve your seats.
          </p>
          <Link
            to="/"
            className="mt-5 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 text-sm font-semibold text-white shadow-sm transition-opacity duration-150 hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900"
          >
            <span>Browse events</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      ) : filteredBookings.length === 0 ? (
        <div className="mx-auto max-w-lg rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            No {activeTab} bookings
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
            You don&apos;t have any bookings with status &ldquo;{activeTab}&rdquo;.
          </p>
          <button
            type="button"
            onClick={() => setActiveTab('all')}
            className="mt-5 inline-flex min-h-[44px] items-center justify-center rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 transition-colors duration-150 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            Show all bookings
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredBookings.map((booking) => (
            <BookingItem
              key={booking.id}
              booking={booking}
              nowMs={nowMs}
              onRequestCancel={(item) => setBookingToCancel(item)}
            />
          ))}
        </div>
      )}

      {bookingToCancel && (
        <CancelBookingModal
          key={bookingToCancel.id}
          booking={bookingToCancel}
          onClose={() => setBookingToCancel(null)}
          onCancelled={handleBookingCancelled}
        />
      )}
    </div>
  );
}
