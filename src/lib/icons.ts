import {
  BookOpen,
  CalendarCheck,
  Compass,
  Crown,
  Flame,
  GraduationCap,
  Heart,
  Library,
  ListChecks,
  Medal,
  NotebookPen,
  RefreshCw,
  Shield,
  Sprout,
  TrendingUp,
  Trophy,
  Waves,
  Wind,
  type LucideIcon,
} from 'lucide-react';

export const ICONS: Record<string, LucideIcon> = {
  'book-open': BookOpen,
  'calendar-check': CalendarCheck,
  compass: Compass,
  crown: Crown,
  flame: Flame,
  'graduation-cap': GraduationCap,
  heart: Heart,
  library: Library,
  'list-checks': ListChecks,
  medal: Medal,
  'notebook-pen': NotebookPen,
  'refresh-cw': RefreshCw,
  shield: Shield,
  sprout: Sprout,
  'trending-up': TrendingUp,
  trophy: Trophy,
  waves: Waves,
  wind: Wind,
};

export function iconFor(name: string): LucideIcon {
  return ICONS[name] ?? Shield;
}
