import { Drama, Music, Presentation, Trophy, type LucideIcon } from 'lucide-react';
import type { EventCategory } from '../types/api';

export interface CategoryTheme {
  label: string;
  icon: LucideIcon;
  headerGradient: string;
  badgeClasses: string;
  iconBadgeClasses: string;
  activeRowClasses: string;
}

export const CATEGORY_THEMES: Record<EventCategory, CategoryTheme> = {
  concert: {
    label: 'Concert',
    icon: Music,
    headerGradient: 'from-fuchsia-700 via-fuchsia-600 to-pink-600',
    badgeClasses: 'bg-black/20 text-white border-white/30',
    iconBadgeClasses:
      'bg-fuchsia-100 text-fuchsia-700 dark:bg-fuchsia-950/70 dark:text-fuchsia-300',
    activeRowClasses:
      'border-fuchsia-300 bg-fuchsia-50/80 dark:border-fuchsia-800/80 dark:bg-fuchsia-950/40',
  },
  conference: {
    label: 'Conference',
    icon: Presentation,
    headerGradient: 'from-sky-700 via-sky-600 to-cyan-600',
    badgeClasses: 'bg-black/20 text-white border-white/30',
    iconBadgeClasses:
      'bg-sky-100 text-sky-700 dark:bg-sky-950/70 dark:text-sky-300',
    activeRowClasses:
      'border-sky-300 bg-sky-50/80 dark:border-sky-800/80 dark:bg-sky-950/40',
  },
  sports: {
    label: 'Sports',
    icon: Trophy,
    headerGradient: 'from-emerald-700 via-emerald-600 to-teal-600',
    badgeClasses: 'bg-black/20 text-white border-white/30',
    iconBadgeClasses:
      'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300',
    activeRowClasses:
      'border-emerald-300 bg-emerald-50/80 dark:border-emerald-800/80 dark:bg-emerald-950/40',
  },
  theatre: {
    label: 'Theatre',
    icon: Drama,
    headerGradient: 'from-amber-700 via-amber-600 to-orange-600',
    badgeClasses: 'bg-black/20 text-white border-white/30',
    iconBadgeClasses:
      'bg-amber-100 text-amber-700 dark:bg-amber-950/70 dark:text-amber-300',
    activeRowClasses:
      'border-amber-300 bg-amber-50/80 dark:border-amber-800/80 dark:bg-amber-950/40',
  },
};
