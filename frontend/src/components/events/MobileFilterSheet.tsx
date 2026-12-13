import { X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { EventCategory } from '../../types/api';
import type { EventFilterState } from '../../utils/eventSearchParams';
import { FOCUS_RING } from '../../utils/styles';
import { EventFilterSidebarContent } from './EventFilterSidebarContent';

interface MobileFilterSheetProps {
  initialFilters: EventFilterState;
  onApply: (nextFilters: EventFilterState) => void;
  onClose: () => void;
}

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function MobileFilterSheet({
  initialFilters,
  onApply,
  onClose,
}: MobileFilterSheetProps) {
  const [draft, setDraft] = useState<EventFilterState>(() => initialFilters);
  const sheetRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    // Focus the close button once mounted so screen readers & keyboard users enter the dialog
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key !== 'Tab' || !sheetRef.current) {
        return;
      }

      const focusables = Array.from(
        sheetRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
      ).filter((el) => el.offsetParent !== null);

      if (focusables.length === 0) {
        event.preventDefault();
        return;
      }

      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement as HTMLElement | null;

      if (event.shiftKey) {
        if (!active || active === first || !sheetRef.current.contains(active)) {
          event.preventDefault();
          last.focus();
        }
      } else if (!active || active === last || !sheetRef.current.contains(active)) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
      previouslyFocused?.focus();
    };
  }, [onClose]);

  const handleToggleCategory = (category: EventCategory) => {
    setDraft((prev) => ({
      ...prev,
      categories: prev.categories.includes(category)
        ? prev.categories.filter((c) => c !== category)
        : [...prev.categories, category],
    }));
  };

  const handleResetDraft = () => {
    setDraft((prev) => ({
      ...prev,
      venue: '',
      categories: [],
      from: '',
      to: '',
      minPriceRupees: '',
      maxPriceRupees: '',
      hideSoldOut: false,
    }));
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end bg-slate-950/60 backdrop-blur-xs lg:hidden"
      onClick={onClose}
    >
      <div
        ref={sheetRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="mobile-filter-sheet-title"
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[85vh] w-full flex-col rounded-t-3xl border-t border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <h2
            id="mobile-filter-sheet-title"
            className="text-lg font-bold text-slate-900 dark:text-white"
          >
            Filters
          </h2>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close filters"
            className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-slate-500 transition-colors duration-150 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white ${FOCUS_RING}`}
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-2">
          <EventFilterSidebarContent
            idPrefix="mobile-filter"
            filters={draft}
            onToggleCategory={handleToggleCategory}
            onChangePriceRange={(minPriceRupees, maxPriceRupees) =>
              setDraft((prev) => ({ ...prev, minPriceRupees, maxPriceRupees }))
            }
            onChangeDateRange={(from, to) =>
              setDraft((prev) => ({ ...prev, from, to }))
            }
            onChangeVenue={(venue) => setDraft((prev) => ({ ...prev, venue }))}
            onToggleHideSoldOut={() =>
              setDraft((prev) => ({ ...prev, hideSoldOut: !prev.hideSoldOut }))
            }
          />
        </div>

        <div className="flex gap-3 border-t border-slate-200 bg-white px-5 py-4 dark:border-slate-800 dark:bg-slate-900">
          <button
            type="button"
            onClick={handleResetDraft}
            className={`inline-flex min-h-[44px] flex-1 items-center justify-center rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 transition-colors duration-150 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 ${FOCUS_RING}`}
          >
            Reset
          </button>
          <button
            type="button"
            onClick={() => onApply(draft)}
            className={`inline-flex min-h-[44px] flex-1 items-center justify-center rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 text-sm font-semibold text-white shadow-sm transition-opacity duration-150 hover:opacity-95 ${FOCUS_RING}`}
          >
            Apply
          </button>
        </div>
      </div>
    </div>
  );
}
