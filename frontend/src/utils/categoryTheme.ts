import { Drama, Music, Presentation, Trophy, type LucideIcon } from 'lucide-react';
import type { EventCategory } from '../types/api';

export interface CategoryTheme {
  label: string;
  icon: LucideIcon;
  headerGradient: string;
  badgeClasses: string;
}

export const CATEGORY_THEMES: Record<EventCategory, CategoryTheme> = {
  concert: {
    label: 'Concert',
    icon: Music,
    headerGradient: 'from-fuchsia-700 via-fuchsia-600 to-pink-600',
    badgeClasses: 'bg-black/20 text-white border-white/30',
  },
  conference: {
    label: 'Conference',
    icon: Presentation,
    headerGradient: 'from-sky-700 via-sky-600 to-cyan-600',
    badgeClasses: 'bg-black/20 text-white border-white/30',
  },
  sports: {
    label: 'Sports',
    icon: Trophy,
    headerGradient: 'from-emerald-700 via-emerald-600 to-teal-600',
    badgeClasses: 'bg-black/20 text-white border-white/30',
  },
  theatre: {
    label: 'Theatre',
    icon: Drama,
    headerGradient: 'from-amber-700 via-amber-600 to-orange-600',
    badgeClasses: 'bg-black/20 text-white border-white/30',
  },
};
